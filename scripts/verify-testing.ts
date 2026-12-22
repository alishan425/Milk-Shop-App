import { reportFailure, verifiedRun } from "./test-target-policy"

verifiedRun().catch(reportFailure)
