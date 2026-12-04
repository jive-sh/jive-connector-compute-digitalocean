# jive-connector-compute-digitalocean

A Jive compute connector for DigitalOcean: a Convex component, `computeDigitalocean`, implementing
`ComputeComponentApi` from [jive-abstract-connector-compute](https://github.com/jive-sh/jive-abstract-connector-compute).
Each worker runs its task on a droplet of its own, from the task's container image. The droplet sits behind a Cloud
Firewall, and the container is narrowed further by Docker to the network its step's kind allows. Workers mount
DigitalOcean network file shares as volumes. A worker reports its result once, and its droplet is always removed: when
it reports, when it fails to start, and at its deadline.

## Install it in a Convex app

```ts
// convex/convex.config.ts
import computeDigitalocean from "jive-connector-compute-digitalocean/convex.config.js";

app.use(computeDigitalocean, { env: { CONNECTION_KEY: app.env.CONNECTION_KEY, WORKER_REPORT_URL: app.env.WORKER_REPORT_URL } });
```

| Setting | Is |
| --- | --- |
| `CONNECTION_KEY` | Seals each connection's DigitalOcean tokens. Unset, nothing connects |
| `WORKER_REPORT_URL` | The HTTPS address of the app's route to `reports:report`, which every worker's droplet posts its result to. Unset, no worker starts |
| `DIGITALOCEAN_API_URL`, `DIGITALOCEAN_OAUTH_URL` | Unset, DigitalOcean's. Tests name fakes on 127.0.0.1; any other address must be HTTPS |

The app must route `WORKER_REPORT_URL` to the component. `example/convex/http.ts` does it in one route, and answers
the droplet only whether its report was taken.

## Signing in

A connection holds one DigitalOcean team's OAuth tokens, and a person connects it from the Jive app: Compute, then
DigitalOcean. Their whole part is picking the region and clicking Authorize on DigitalOcean's own page. No token is
created, copied or pasted by hand.

The package root exports two things the Jive server reads:

- `digitalOceanIdentity` (`src/identity.ts`): the system, its name, and how it connects: one input, `region` (the
  region workers with no volume run in, a choice of the regions with network file shares), then an `oauth-pkce` step.
- `digitalOceanOAuth` (`src/oauth.ts`): DigitalOcean's authorization endpoint, Jive's client id and the scopes. The
  client is public: DigitalOcean registered it by [dynamic client registration](https://docs.digitalocean.com/reference/api/oauth/)
  with no secret, and its one redirect is the server's `/connectors/oauth/callback`.

The server builds the consent link with its own state, its callback and the S256 challenge of a verifier it keeps. When
the code comes back, it calls `connection:connect` with `{ code, verifier, redirectUri, inputs }`. The component
exchanges the code (`DigitalOceanSignIn`, `src/component/signIn/interface.ts`), so a token first exists inside it, and
seals the tokens behind the gate. A public client's access token lasts an hour; the gate refreshes it, and DigitalOcean
takes each refresh token once. Disconnecting revokes the access token.

An organization may connect several DigitalOcean teams. `connection:forOrganization` lists one entry per team (its
account is the team's id and name), and `connection:ofOrganization` refuses when there is more than one, so callers name
the connection. Each worker records the team whose connection started it. It is read, listed and removed only through that
connection, and the sweep of one team's connection never touches another team's workers. The removal at a worker's
deadline and the check of a volume's `mount` grant find the connection by that team's id. A worker id is unique per
organization: starting one already started through another team's connection is refused.

A connection makes no credential for a job (`issue` is `unavailable`). A task's droplet holds only its one-time report
secret.

## A worker's life

1. `workers:create` checks the spec first. It needs the image reference, environment names and values an env file can
   carry, a timeout of 1 second to 24 hours, a network policy of addresses (never domains), and for each volume a
   `mount` grant and a ready share. Any refusal comes before anything is made.
2. It writes the worker's record: its tag (`jive-worker-<random>`), its creator, its deadline and the sha256 of a
   one-time report secret. Only the hash is kept. The record also schedules the worker's removal for 60 seconds past
   its deadline.
3. It creates a Cloud Firewall bound to the worker's tag, so the droplet is covered from its first boot. Nothing comes
   in. Out go HTTPS and DNS for the host (to pull the image and report), NFS (TCP 2049) to each mounted share's
   host, and what the step's kind allows.
4. It creates the droplet, in the cheapest size with the CPUs and memory asked for. The droplet goes in the volumes'
   region and VPC, or the connection's region, and carries `jive-worker`, the organization's tag and its own tag.
5. The droplet's boot script (`src/component/bootScript.ts`) does four things. It pulls the image, and mounts each
   share as a Docker NFS volume. It sets the container's network: `--network none` for kind `none`; for `addresses`, a
   bridge of its own whose forwarded traffic the host's DOCKER-USER chain drops except to those blocks and ports; for
   `internet`, Docker's default. It then runs the task once, under `timeout` at the deadline.
6. When the container exits, the droplet posts its exit code and the last 64 KiB of its output to `WORKER_REPORT_URL`
   with its secret. `reports:report` takes it once, before the deadline, and only with that worker's secret. The output
   is stored as a file, and the worker's machine is removed at once.
7. `workers:get` answers the worker's state, exit code and output, before and after its machine is gone, and `machines`:
   how many droplets DigitalOcean shows carrying the worker's own tag at that moment (0.4.0), 0 once its machine is gone.

A container never runs privileged. The only Docker flags it gets are the ones this connector writes, each with only
the values it writes (`ALLOWED_FLAGS`). Anything else, such as `--privileged`, `--cap-add`, `--device`, `--pid host`,
`--network host` or a bind mount, is refused before the droplet is made. The task's command comes after the image,
where Docker reads nothing of it.

### Cleanup

A worker's machine (its droplets and its firewall) is removed by any of these, whichever comes first:

- the report;
- the removal scheduled at the deadline, which acts through `workers:remove` as the worker's creator, so the grant is
  checked again;
- the sweep, which every `workers:create`, `get` and `list` call runs first. It removes the machine of each of the
  organization's workers that has ended or is past its deadline. It also removes every droplet carrying the
  organization's tag that no live worker owns.

A machine is found by its recorded ids and by its own tag, so a droplet created just before its id could be recorded is
removed too. A create that fails at DigitalOcean removes what it made and ends the worker `failed`. If every grant of
the worker's creator is taken away, the scheduled removal is refused, and the machine waits for the organization's next
worker call. Give workflows `run` on every worker (`*`) of their pools, so they can read and remove what they start.

## Work on it

- `bun test` runs the component on an in-memory Convex (convex-test) against a fake DigitalOcean API and OAuth server
  on 127.0.0.1 (`test/fakeDigitalOcean.ts`). The boot script, the firewall rules and Docker's flags have tests of their
  own (`test/bootScript.test.ts`). Every cleanup path, the single-use report and the refusal of every flag but the
  allowed ones fail a test when broken: a mutation check broke each in turn: all 13 broken versions failed, as did 6 more that each let one team's connection reach another team's workers.
- After changing the component's functions, run `bun run codegen`, which regenerates `src/component/_generated`
  against a local Convex backend. Commit the result.
- A push to `main` publishes the version in package.json to npm.

## Not checked against DigitalOcean yet

- The droplet image `docker-20-04` and the share resize action (`POST /v2/nfs/{id}/actions`, `type: resize`).
- Whether DigitalOcean accepts digits in a share's name, which its docs describe as lowercase letters and dashes.
