# SkillHawk community automation

[Contributor and maintainer guide](../community/README.md) · [Public dashboard](../community/DASHBOARD.md) · [Review overlapping submissions](../community/DASHBOARD.md#review-overlapping-submissions)

The catalog has 16 legacy entries and 256 topic/angle pairs. Preserve ordering to keep legacy IDs stable. The daily queue also accepts `community_issue_tick` dispatch events. No PAT is needed. The queue checks all labelled tasks, including retired ones, and the changed paths of open PRs. Manual and scheduled runs use the same limits.

The guard identifies tasks by ID or file path. The current review policy supersedes earlier issue instructions. Use `/claim` and provide an explicit closing reference. Fast merges are opt-in after approval. An older submission does not need to be reopened or resubmitted for manual review.

The dashboard records one snapshot per UTC date, retains up to 366 samples and refreshes the README summary. Ranking uses merged PRs. The separate discovery workflow creates review drafts as artifacts and never submits them.

## Find a collection

Open [Review collection proposals](https://github.com/Berserk-hub150/skillhawk/actions/workflows/promotion-discovery.yml), select a daily run and read the job summary or download `collection-drafts`. It covers SkillHawk, AI Skill Navigator and CircuitCraft. It checks public READMEs, common contribution-guide paths and earlier proposals by the owner. Matching is heuristic. Confirm the list is active and re-read its submission policy, including any author disclosure rules. Recheck open and closed PRs before submitting. If the list asks for a form, follow that route. Skip any list that does not welcome the submission.

The workflow uses read-only repository permissions. It never calls the legacy publishing tool. Drafts are visible to readers of workflow runs. Do not include private material.
