# Fred Cook — CV draft (content only, layout to follow)

<!--
Notes for review (delete before publishing):
- [TODO] = something only you know.
- Two versions are planned, built from this one source:
    TRACKING = tracking/estimation roles.  GENERAL = broader software roles.
  Lines tagged {tracking} or {general} appear only in that version; untagged lines appear in both.
- Left out on purpose: customer, trial and site names (Saab, Heathrow, OSL/Sunnyside, HADO, RMSS, GDIT,
  FACE, EchoGuard, G1X, Aeroscope, BlueBear), the FASTER programme name, the Submarine Delivery Agency,
  AUKUS, and the submarine application itself.
- Not claimed on purpose: tracking-accuracy figures, GPU speed-ups, public PyPI.
-->

fred@fredcook.co.uk · github.com/fred-cook · fredcook.co.uk · **SC cleared**

{tracking}
Principal Software Engineer specialising in real-time target tracking. I design and build
particle-filter trackers and the sensor-fusion systems around them, from the probabilistic
models through to production services that use defence interoperability standards (SAPIENT /
BSI Flex 335). PhD in physics. Holds SC clearance.

{general}
Principal Software Engineer and physicist with ten years of Python. I build data-heavy,
real-time systems end to end: probabilistic algorithms, computer vision, GPU computing,
distributed services and the test and CI infrastructure that keeps them reliable. I'm
comfortable taking a problem from bid to prototype to product. Holds SC clearance.

## Experience

### Riskaware · Bristol · Oct 2021 – present
*Software Engineer → Principal Software Engineer*

#### Octa: multi-sensor tracking and classification system (2022 – present)
Founding developer, and now a lead contributor, on Octa: a containerised system that tracks,
classifies and assesses aerial targets (drones, aircraft, birds) in real time from many
different sensors. It runs as about 16 Docker services over RabbitMQ and speaks SAPIENT (BSI
Flex 335) to external sensors and command systems. I wrote about 55% of the non-merge commits,
reviewed and merged more than 200 merge requests in a team of about 10, and act as the mentor
who onboards new developers onto the codebase.

*Particle filter (designed and built from scratch, about 99% of the current code)*
- Designed and wrote Octa's tracking engine: a multiple-model SIR particle filter in fully
  vectorised NumPy that tracks targets in 3D and **classifies them at the same time**. Each
  target class (rotary wing, fixed wing, aircraft, bird) has its own motion models, so the
  model posterior gives a target-type likelihood.
- {tracking} Models: constant velocity, constant acceleration and coordinated turn, with interacting-model
  transitions through a block-diagonal Markov matrix, plus speed, height and lateral-acceleration envelopes.
- {tracking} Systematic resampling triggered by effective sample size, adaptive particle counts (10k → 1k),
  full-covariance and missing-axis likelihoods using per-detection sensor errors, and recovery of lost tracks.
- Took the filter through three architectures as the system grew: a standalone library,
  a single vectorised multi-target array, and per-target filters in their own service.
- {tracking} Prototyped a particle PHD filter for target birth and death (clustering with Gaussian
  mixtures and BIC) and a batched PyTorch filter that can run on a GPU.
- {tracking} Built an offline batch runner that turns recorded data into classifier training sets, and a
  filter performance metric. The filter has about 180 unit tests.

*System architecture and integration*
- Shaped the service architecture: RabbitMQ messaging with Pydantic-validated schemas, the
  shared libraries, and separating out the fusion engine and tracker as their own services.
- Created and owned the **Bayesian fusion engine**, which combines tracker, CNN, intent,
  anomaly and deception classifier outputs into one posterior per target, with
  hysteresis-based threat and decoy alerting.
- Built the **SAPIENT gateway**, the headline feature of v3.0: protobuf over TCP in server
  and client modes, registration, status and detection reporting, alerts and ICD compliance.
- Load-tested the full system on recorded trial data: it sustained about 200 detections/s (about
  22 targets at 10 Hz) with a median latency of about 30 ms at 20 targets.
- Found and fixed an activation-function mismatch in the anomaly detector that cut false
  anomaly flags on background traffic from 26% to 1%.
- Created the team's typed **SAPIENT Python library** (`sapient-msg`, Flex 335 v1 and v2) with automated
  build and release, and a **test-data simulator** with synthetic target and rotating-radar sensor models.
- {general} Built data pipelines that turn real sensor trial recordings into labelled, replayable datasets,
  and helped grow the test suite to about 720 tests with end-to-end integration tests in GitLab CI.

#### Passive bearings-only tracking (2024 – 2025)
Sole developer of a prototype multi-target tracker for a UK MOD customer, across two
three-month projects.
- Built a particle-filter tracker that estimates target position and motion from passive
  bearings alone, measured from a single moving platform with hull-mounted or towed sensors.
- {tracking} Dealt with bearings-only observability (range is unobservable without ownship
  manoeuvre) and with the mirror-image ambiguity that towed arrays produce, keeping
  both hypotheses alive until they could be resolved.
- Tracked several targets at once, in Python and NumPy.

#### Seabed infrastructure damage detection (2026)
- Built an OpenCV computer-vision pipeline that searches hundreds of square kilometres of
  side-scan sonar imagery for linear scars left by towed objects that could damage
  underwater infrastructure.
- Tiled the imagery, denoised it, ran Canny edge detection and linear Hough transforms, filtered
  the candidate lines and wrote georeferenced detections out for GIS review.

#### Crowd evacuation modelling on GPU (2021 – 2022)
- Modelled crowds leaving a stadium with Dijkstra-based path finding, accelerated
  on GPU with CuPy, simulating **100,000 people in real time**.

#### Bids and technical leadership
- Wrote or co-wrote many technical bids across a wide range of topics, including navigation from
  signals of opportunity in GNSS-denied environments, multi-camera pixel-to-voxel detection
  of objects in an airspace, and passive bearings-only tracking.
- Mentored three developers joining Octa, getting them productive on the codebase.

## Education

### PhD Physics — University of Bristol · 2016 – 2021
*Development of Apparatus for Ice Nucleation Studies.* Built three automated experimental
systems ([one published](https://amt.copernicus.org/articles/13/2785/2020)), including OpenCV
software to detect and track freezing droplets, a reverse-engineered picolitre droplet
printer, and microcontroller-based experiment control.

### MSci Physics — University of Bristol · 2012 – 2016
First class honours.

### A-levels — Alleyn's School · 2012
Physics A*, Maths A*, Economics A.

## Skills

- **Python (10 years):** NumPy, SciPy, pandas, PyTorch, scikit-learn, OpenCV, CuPy, Pydantic,
  FastAPI, asyncio, pytest, mypy, ruff, uv.
- **Estimation and tracking:** particle filters (SIR, multiple-model, PHD), bearings-only
  tracking, Bayesian fusion, sensor error models and coordinate frames.
- **Computer vision and GPU:** OpenCV (edge detection, Hough transforms, object tracking), CuPy and PyTorch on GPU.
- **Systems:** Docker, RabbitMQ, Protocol Buffers and SAPIENT / BSI Flex 335, PostgreSQL/PostGIS,
  GitLab CI, Azure.
- **Other:** C/C++, Go (hobby), git, AI-assisted development.

## Selected personal projects ([github.com/fred-cook](https://github.com/fred-cook))

- **[grid-filler](https://github.com/fred-cook/grid-filler):** fills crossword grids with themed words
  using a constrained recursive search. It's the tool behind the cryptic crosswords on fredcook.co.uk.
- **[numpy-gnn](https://github.com/fred-cook/numpy-gnn):** a graph neural network written from first principles in NumPy.
- **[fredcook.co.uk](https://fredcook.co.uk):** Jekyll site with an interactive map of Bristol
  pubs with dartboards, and crosswords.

## Publications

- Cook et al., *A pyroelectric thermal sensor for automated ice nucleation detection*,
  Atmos. Meas. Tech. 13, 2785–2795 (2020).
