# NFR-09 timing report (TEST-12.4p)

> Recorded on the deployed `v1.0.0` (R-S7, [#87](https://github.com/Nuggetkub/cpe334-course-project-management-system/issues/87)). The perf seed ran once from Cloud Shell at 11:25 ICT, before this run, in one transaction with the demo step off ("Perf fixtures ready"); the script exited with code 0. The report below is the script's Markdown output, unchanged except for the revision line, which the contract (§3) asks the person running it to add. The matching [JSON](nfr09-report-v1.0.0.json) holds the same statistics unrounded; it does not list the individual samples. No password or token appears in either file.
>
> Other data in the database during the run: the demo seed, the UAT data and ten Demo Team A milestones named TEST1 to TEST10 (ids 22–31). None of them belongs to the Perf Supervisor's 20 teams, so E1 to E3 don't read them; the workload checks confirmed the exact Perf dataset.

- Date: 2026-12-10 11:26 ICT
- Base URL: https://cpms-2ww7lkzxja-as.a.run.app
- Commit: `c8bc768b69c110ca9a6043f2a8ae42728be87164`
- Cloud Run revision: `cpms-00011-v5m` (from the Console: the only revision serving traffic)
- Method: 5 warm-up requests discarded, then 50 sequential timed requests per endpoint (concurrency 1), as the Perf Supervisor of all 20 teams; p95 by the nearest-rank rule (the 48th of 50 sorted); limit p95 < 500 ms.
- Workload checks: passed (20 Perf teams, 200 milestones, 200 submissions, 60 feedback entries, 5 versions on E2).
- Cold start: 2951.4 ms (the first request, GET /api/ready; service idle beforehand). Not counted in p95.

| Endpoint | Path | n | min (ms) | median (ms) | p95 (ms) | max (ms) | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E1 | `/api/teams/5/milestones` | 50 | 40.4 | 49.0 | 62.4 | 82.6 | PASS |
| E2 | `/api/milestones/32/submissions` | 50 | 32.5 | 38.4 | 51.4 | 57.2 | PASS |
| E3 | `/api/overview` | 50 | 51.9 | 60.3 | 275.4 | 285.0 | PASS |

Times are truncated to 0.1 ms for display; the JSON file has the raw values, and each verdict uses the raw p95.

**Overall: PASS**
