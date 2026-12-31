#!/usr/bin/env bash
set -euo pipefail

API=https://circleci.com/api/v2
PROJECT="gh/$CIRCLE_PROJECT_USERNAME/$CIRCLE_PROJECT_REPONAME"

request() {
  curl --fail --silent --show-error --max-time 30 --header "Circle-Token: $CIRCLECI_CANCEL_TOKEN" "$@"
}

pipelines=$(request "$API/project/$PROJECT/pipeline?branch=main" |
  jq -r --argjson current "$CURRENT_PIPELINE" '.items[] | select(.number < $current) | .id')

for pipeline in $pipelines; do
  workflows=$(request "$API/pipeline/$pipeline/workflow" |
    jq -r '.items[] | select(.status == "running" or .status == "failing") | .id')

  for workflow in $workflows; do
    approved=$(request "$API/workflow/$workflow/job" |
      jq 'any(.items[]; .type == "approval" and .status == "success")')

    if [ "$approved" != "false" ]; then
      echo "Leaving $workflow: approved for deployment"
      continue
    fi

    if request --request POST --output /dev/null "$API/workflow/$workflow/cancel"; then
      echo "Cancelled $workflow"
    else
      echo "Could not cancel $workflow"
    fi
  done
done
