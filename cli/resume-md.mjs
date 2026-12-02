#!/usr/bin/env node
// Entry point for `npx resume-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/resume-md/scripts/resume-md.mjs';

main();
