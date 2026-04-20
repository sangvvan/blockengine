#!/usr/bin/env bash
# scripts/orchestrate.sh
# RUN THIS DIRECTLY FROM TERMINAL — not inside a Claude Code session
# Usage: ./scripts/orchestrate.sh "Feature description"

set +e
FEATURE="${1:-}"
[ -z "$FEATURE" ] && echo "Usage: ./scripts/orchestrate.sh \"feature\"" && exit 1

# ── Load config ────────────────────────────────────────────────
source .agent/config/agent.config
source scripts/load-skills.sh

# ── CLI flag overrides ─────────────────────────────────────────
for arg in "$@"; do
  case $arg in
    --interactive)    INTERACTIVE=true  ;;
    --no-interactive) INTERACTIVE=false ;;
    --auto-merge)     AUTO_MERGE=true   ;;
    --skip-local)     LOCAL_LLM=false   ;;
  esac
done

# ── Setup ──────────────────────────────────────────────────────
DATE=$(date +%Y-%m-%d)
BRANCH="feature/$(echo "$FEATURE" | tr '[:upper:]' '[:lower:]' | sed 's/ /-/g' | cut -c1-50)"
REPORT_FILE="output/reports/${DATE}-$(echo "$FEATURE" | tr '[:upper:]' '[:lower:]' | sed 's/ /-/g' | cut -c1-30).md"
mkdir -p output/reports

# ── HARD-CODED non-interactive flags ──────────────────────────
# These must NEVER be removed — agents run silently, no questions
# --print                       = non-interactive output mode
# --dangerously-skip-permissions = skip all permission prompts
# --no-interactive              = disable interactive mode entirely
if [ "$INTERACTIVE" = "true" ]; then
  CLAUDE_FLAGS="-p"
  CLAUDE_IMPL_FLAGS="-p"
else
  CLAUDE_FLAGS="-p --dangerously-skip-permissions"
  CLAUDE_IMPL_FLAGS="-p --dangerously-skip-permissions"
fi

# ── Helpers ────────────────────────────────────────────────────
BLUE='\033[0;34m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
phase_header() { echo -e "\n${BLUE}══ Phase $1: $2 ══${NC}"; }
phase_pause() {
  [ "$INTERACTIVE" = "true" ] && {
    echo -e "\n${YELLOW}Phase $1 done. Press ENTER to continue or Ctrl+C to stop.${NC}"
    read -r
  }
}
should_skip() { echo "$SKIP_PHASES" | tr ',' '\n' | grep -q "^${1}$"; }
append() { echo "$1" >> "$REPORT_FILE"; }

# ── Shared instruction appended to every prompt ───────────────
# This prevents agents from asking questions mid-pipeline
NO_QUESTION="
PIPELINE RULE — NON-NEGOTIABLE:
- You are running inside an automated pipeline
- Do NOT ask any questions
- Do NOT ask 'Would you like me to continue'
- Do NOT ask for confirmation before proceeding
- Do NOT suggest next steps as questions
- Complete your task, output your summary block, then STOP
- The next phase starts automatically"

# ── Init report ────────────────────────────────────────────────
cat > "$REPORT_FILE" << HEADER
# Feature Report: $FEATURE
Date         : $DATE
Branch       : $BRANCH
Project type : $PROJECT_TYPE
Mode         : $([ "$INTERACTIVE" = "true" ] && echo "Interactive" || echo "Automatic")
HEADER

echo ""
echo -e "${BLUE}  Agent Team — Starting${NC}"
echo "  Feature      : $FEATURE"
echo "  Project type : $PROJECT_TYPE"
echo "  Mode         : $([ "$INTERACTIVE" = "true" ] && echo 'Interactive' || echo 'Automatic (fully silent)')"
echo ""

# ══════════════════════════════════════════════════════════════
# PHASE 1 — BA Agent
# ══════════════════════════════════════════════════════════════
if ! should_skip 1; then
  phase_header "1" "BA Agent — Requirements + User Stories"

  BA_PROMPT=$(build_prompt "ba" "
Feature: \"$FEATURE\"
Date: $DATE

1. Find next REQ number (check docs/requirements/).
2. Create docs/requirements/REQ-{n}.md — use REQ-001.md as template.
3. Create all User Stories in docs/user-stories/US-{n}.md.
   Each US must have Given/When/Then acceptance criteria.
4. Update docs/traceability.md.

Self-review using your checklist. Fix any gaps before finishing.

Output your ## BA Summary block then STOP.
$NO_QUESTION")

  OUT=$(claude $CLAUDE_FLAGS "$BA_PROMPT" \
    --allowedTools "Read,Write,Edit,MultiEdit,Glob,Grep")
  echo "$OUT"
  append "## Phase 1 — Requirements & User Stories"
  append "$OUT"
  append ""
  phase_pause 1 2
fi

# ══════════════════════════════════════════════════════════════
# PHASE 2 — Architect Agent
# ══════════════════════════════════════════════════════════════
if ! should_skip 2; then
  phase_header "2" "Architect Agent — Tasks + LLM Routing"

  ARCH_PROMPT=$(build_prompt "architect" "
Feature: \"$FEATURE\"
Date: $DATE
Project type: $PROJECT_TYPE
Local model: $LOCAL_MODEL | Cloud model: $CLOUD_MODEL

1. Design DB schema changes if needed — docs/decisions/ADR-{n}.md.
2. Find next TASK numbers (check docs/tasks/).
3. Create TASK-{n}.md for every unit of work.
   Order: backend tasks first, then iOS tasks, then QA task.
4. Fill llm_execution for every task using your routing rules.
   HARD RULE: payment/auth/security → target: cloud always.
5. Update docs/traceability.md.

Self-review using your checklist. Fix any gaps before finishing.

Output your ## Architect Summary block then STOP.
$NO_QUESTION")

  OUT=$(claude $CLAUDE_FLAGS "$ARCH_PROMPT" \
    --allowedTools "Read,Write,Edit,MultiEdit,Glob,Grep")
  echo "$OUT"
  append "## Phase 2 — Architecture & Tasks"
  append "$OUT"
  append ""
  phase_pause 2 3
fi

# ══════════════════════════════════════════════════════════════
# PHASE 3 — Local LLM
# ══════════════════════════════════════════════════════════════
if ! should_skip 3 && [ "$LOCAL_LLM" = "true" ]; then
  phase_header "3" "Local Agent — LM Studio ($LOCAL_MODEL)"

  if curl -s $LOCAL_ENDPOINT/models > /dev/null 2>&1; then
    source .venv/bin/activate 2>/dev/null || true
    LOCAL_OUT=$(python scripts/run_local_tasks.py 2>&1)
    echo "$LOCAL_OUT"

    REVIEW_PROMPT=$(build_prompt "review" "
Phase 3 just completed: LM Studio ran local tasks for: \"$FEATURE\"
Read all files in output/local/ created today ($DATE).
Check against conventions in loaded skills. Fix violations inline.

Output your ## Phase 3 Review block then STOP.
$NO_QUESTION")

    REV=$(claude $CLAUDE_FLAGS "$REVIEW_PROMPT" \
      --allowedTools "Read,Write,Edit,MultiEdit,Glob")
    echo "$REV"
    append "## Phase 3 — Local Tasks"
    append "$LOCAL_OUT"
    append "$REV"
  else
    echo "  LM Studio not running — skipping local tasks."
    append "## Phase 3 — Skipped (LM Studio not running)"
  fi
  append ""
  phase_pause 3 4
else
  should_skip 3 && echo "  Phase 3: Skipped (SKIP_PHASES)"
  [ "$LOCAL_LLM" = "false" ] && echo "  Phase 3: Skipped (LOCAL_LLM=false)"
fi

# ══════════════════════════════════════════════════════════════
# PHASE 3.5 — Design Agent (semi-auto: you use Claude Design in browser)
# ══════════════════════════════════════════════════════════════
if ! should_skip 3.5; then
  # Only run if project has a UI layer
  if echo "$PROJECT_TYPE" | grep -qE "ios|android|web|frontend|tool"; then
    phase_header "3.5" "Design Agent — mode: ${DESIGN_MODE:-manual} (platform: ${PLATFORM:-ios})"

    # ══════════════════════════════════════════════════════════════
    # Branch A — AUTO mode (Claude Design API — future)
    # ══════════════════════════════════════════════════════════════
    if [ "$DESIGN_MODE" = "auto" ]; then
      if [ -z "$CLAUDE_DESIGN_API_KEY" ]; then
        echo -e "${YELLOW}  WARN: DESIGN_MODE=auto but no CLAUDE_DESIGN_API_KEY.${NC}"
        echo -e "${YELLOW}  Falling back to manual mode.${NC}"
        DESIGN_MODE=manual
      else
        # Design Agent calls the API directly for each US
        AUTO_PROMPT=$(build_prompt "design" "
Feature: \"$FEATURE\"
Platform: ${PLATFORM:-ios}
API endpoint: $CLAUDE_DESIGN_ENDPOINT
API key: available in env CLAUDE_DESIGN_API_KEY

For each User Story with a UI:
1. Read the US file for context (traces_to, AC, etc.)
2. Read docs/design/system/tokens.md for brand tokens
3. Build a design brief following the brief.md format you used in manual mode
4. Call Claude Design API:
     POST $CLAUDE_DESIGN_ENDPOINT
     Authorization: Bearer \$CLAUDE_DESIGN_API_KEY
     Body: { brief, platform: ${PLATFORM:-ios}, tokens: {...} }
5. Save the returned HTML to docs/design/screens/{US-id}/mockup.html
6. Save the returned handoff bundle to docs/design/handoff/{US-id}.bundle
7. Extract spec.md and notes.md from the response (same format as manual mode)

Output your ## Design Summary block listing all auto-generated screens.

PIPELINE RULE: Do NOT ask questions. Do NOT pause. Fully automatic.")

        OUT=$(claude $CLAUDE_FLAGS "$AUTO_PROMPT" \
          --allowedTools "Read,Write,Edit,MultiEdit,Bash,Glob,Grep")
        echo "$OUT"
        append "## Phase 3.5 — Design (auto mode)"
        append "$OUT"
        append ""
        phase_pause 3.5 4
      fi
    fi

    # ══════════════════════════════════════════════════════════════
    # Branch B — MANUAL mode (current — use Claude Design in browser)
    # ══════════════════════════════════════════════════════════════
    if [ "$DESIGN_MODE" = "manual" ] || [ -z "$DESIGN_MODE" ]; then
      # ── Step 1: Generate brief.md files ──────────────────────────
      BRIEF_PROMPT=$(build_prompt "design" "
Feature: \"$FEATURE\"
Date: $DATE
Platform: ${PLATFORM:-ios}

Your job in THIS step: write a design brief ONLY. Do NOT write HTML.

1. Read all User Stories for this feature in docs/user-stories/.
2. Read docs/design/system/tokens.md for brand tokens.
3. For each US with a UI, write a brief in docs/design/screens/{US-id}/brief.md
   that the user will paste into claude.ai Claude Design.

Brief format:
# Brief for Claude Design: {US-id}

## What to design
(one paragraph describing the screen — what the user sees, what they can do)

## Platform
${PLATFORM:-ios} — follow ${PLATFORM:-ios} HIG/Material/web conventions

## Brand tokens
Primary color   : (from tokens.md)
Background      : (from tokens.md)
Font family     : (from tokens.md)
Radius scale    : (from tokens.md)
Tone            : warm, artisan, trustworthy (food brand)

## Screens / states to produce
- Default / loaded
- Loading (skeleton)
- Empty (no data)
- Error (network fail)

## Components to include
(list from docs/design/system/components.md)

## Interactions
(gestures, transitions, haptics — reference patterns.md)

## Acceptance from US
(copy the Given/When/Then from the US file)

Write ONE brief per US. Save each to docs/design/screens/{US-id}/brief.md.

Output your ## Design Summary block listing all briefs created. STOP.

PIPELINE RULE: Do NOT ask questions. Do NOT write HTML. Briefs only.")

      OUT=$(claude $CLAUDE_FLAGS "$BRIEF_PROMPT" \
        --allowedTools "Read,Write,Edit,MultiEdit,Glob,Grep")
      echo "$OUT"
      append "## Phase 3.5 — Design briefs generated"
      append "$OUT"
      append ""

      # ── Step 2: Instruct the user + wait ─────────────────────────
      echo ""
      echo -e "${YELLOW}══════════════════════════════════════════════════════════${NC}"
      echo -e "${YELLOW}  MANUAL STEP — Claude Design${NC}"
      echo -e "${YELLOW}══════════════════════════════════════════════════════════${NC}"
      echo ""
      echo "  1. Open https://claude.ai in your browser"
      echo "  2. Click the Design icon in the left sidebar"
      echo "  3. For each brief in docs/design/screens/*/brief.md:"
      echo "     - Copy the brief content"
      echo "     - Paste into Claude Design"
      echo "     - Iterate until you like the result"
      echo "     - Click 'Design handoff' → copy the HTML"
      echo "     - Save to docs/design/screens/{US-id}/mockup.html"
      echo ""
      echo "  Briefs ready in: docs/design/screens/*/brief.md"
      echo ""
      echo -e "${YELLOW}  Press ENTER when all mockups are saved, or Ctrl+C to stop.${NC}"
      echo -e "${YELLOW}  (To skip manual step in the future, set DESIGN_MODE=auto${NC}"
      echo -e "${YELLOW}   in .agent/config/agent.config once the API is released)${NC}"
      read -r

      # ── Step 3: Design Agent validates your mockups ──────────────
      phase_header "3.5" "Design Agent — Validating your mockups"

      VALIDATE_PROMPT=$(build_prompt "design" "
Feature: \"$FEATURE\"
Date: $DATE
Platform: ${PLATFORM:-ios}

The user just finished designing in Claude Design and saved mockups to
docs/design/screens/*/mockup.html

Your job now:
1. Read every mockup.html under docs/design/screens/
2. Extract specs into docs/design/screens/{US-id}/spec.md:
   - Color values used (verify against tokens.md)
   - Typography (sizes, weights)
   - Spacing (padding, margins)
   - Component inventory (match to components.md)
   - Interaction notes (match to patterns.md)
3. Write docs/design/screens/{US-id}/notes.md with:
   - Gestures expected
   - Animations / transitions
   - Edge cases (long text, small screens, accessibility)
4. If mockup uses colors/tokens NOT in tokens.md:
   - Flag in a SYSTEM_UPDATES_NEEDED section at the end
   - Do NOT auto-add to tokens.md — leave for Architect review

If a brief.md has no matching mockup.html, flag it in ## Missing Mockups.

Output your ## Design Summary block then STOP.

PIPELINE RULE: Do NOT ask questions. Validate and extract only.")

      OUT=$(claude $CLAUDE_FLAGS "$VALIDATE_PROMPT" \
        --allowedTools "Read,Write,Edit,MultiEdit,Glob,Grep")
      echo "$OUT"
      append "## Phase 3.5 — Design mockups validated"
      append "$OUT"
      append ""
      phase_pause 3.5 4
    fi
  else
    echo "  Phase 3.5: Skipped (no UI in project type)"
  fi
else
  echo "  Phase 3.5: Skipped (SKIP_PHASES)"
fi

# ══════════════════════════════════════════════════════════════
# PHASE 4 — Implementation
# ══════════════════════════════════════════════════════════════
if ! should_skip 4; then
  phase_header "4" "Implementation — Cloud tasks ($CLOUD_MODEL)"

  git checkout -b "$BRANCH" 2>/dev/null || git checkout "$BRANCH"
  git add docs/ output/ 2>/dev/null || true
  git commit -m "docs: scaffold for '$FEATURE'" --allow-empty

  AGENT_ROLES="iOS Agent and Backend Agent"
  echo "$PROJECT_TYPE" | grep -q "embedded" && AGENT_ROLES="$AGENT_ROLES and Embedded Agent"

  IMPL_PROMPT=$(build_prompt "ios" "
You are acting as: $AGENT_ROLES
Feature: \"$FEATURE\"
Date: $DATE

Read ALL TASK files in docs/tasks/ where:
  llm_execution.target = cloud AND status = todo

Before implementing ANY iOS UI task:
- Read the corresponding design spec in docs/design/screens/{US-id}/spec.md
- Check docs/design/system/tokens.md for color/typography/spacing values
- Check docs/design/system/components.md for reusable components
- Never hardcode visual values — always use DesignSystem/ references

Implement each task fully as the correct agent role.
Order: backend tasks first, then iOS tasks.
After each task:
  - Write code to correct file path
  - Update task status → done, completed_at → $DATE
  - git commit using format from core/git skill

Then act as Review Agent:
  Check output against all loaded skills. Fix violations. Commit fixes.

Update docs/traceability.md at the end.

Output ## iOS Summary, ## Backend Summary, ## Phase 4 Review then STOP.
$NO_QUESTION")

  OUT=$(claude $CLAUDE_IMPL_FLAGS "$IMPL_PROMPT" \
    --allowedTools "Read,Write,Edit,MultiEdit,Bash,Glob,Grep")
  echo "$OUT"
  append "## Phase 4 — Implementation"
  append "$OUT"
  append ""
  phase_pause 4 5
fi

# ══════════════════════════════════════════════════════════════
# PHASE 5 — QA
# ══════════════════════════════════════════════════════════════
if ! should_skip 5; then
  phase_header "5" "QA Agent — Tests"

  QA_PROMPT=$(build_prompt "qa" "
Feature: \"$FEATURE\"
Date: $DATE
Project type: $PROJECT_TYPE

1. Create docs/qa/{US-id}-test-plan.md for each US in this feature.
   Every acceptance criteria → at least one test case.
2. Run tests if infrastructure exists:
   Backend: cd backend && python -m pytest --tb=short 2>&1 | tail -30
   iOS: xcodebuild test 2>&1 | tail -30
3. Fix failing tests. Re-run to confirm.
4. Update docs/traceability.md.

Self-review using your checklist. Fix any gaps before finishing.

Output your ## QA Summary block then STOP.
$NO_QUESTION")

  OUT=$(claude $CLAUDE_FLAGS "$QA_PROMPT" \
    --allowedTools "Read,Write,Edit,MultiEdit,Bash,Glob,Grep")
  echo "$OUT"
  append "## Phase 5 — QA"
  append "$OUT"
  append ""
  phase_pause 5 6
fi

# ══════════════════════════════════════════════════════════════
# PHASE 6 — PR
# ══════════════════════════════════════════════════════════════
if ! should_skip 6; then
  phase_header "6" "DevOps — Push + GitHub PR"

  git add -A
  git commit -m "feat: complete '$FEATURE'" --allow-empty
  git push -u origin "$BRANCH"

  DEVOPS_PROMPT=$(build_prompt "devops" "
Feature: \"$FEATURE\"
Branch: $BRANCH
Date: $DATE
Report: $REPORT_FILE

Read docs/traceability.md and $REPORT_FILE.
Write a GitHub PR body following the core/pr skill format.
Include LLM routing stats: local ($LOCAL_MODEL) vs cloud ($CLOUD_MODEL) task count.

Output only the PR body markdown then STOP.
$NO_QUESTION")

  PR_BODY=$(claude $CLAUDE_FLAGS "$DEVOPS_PROMPT" \
    --allowedTools "Read,Glob")

  gh pr create \
    --title "feat: $FEATURE" \
    --body "$PR_BODY" \
    --base develop \
    --label "ai-generated"

  PR_URL=$(gh pr view --json url -q .url 2>/dev/null || echo "check GitHub")
  append "## Phase 6 — Pull Request"
  append "PR: $PR_URL"

  [ "$AUTO_MERGE" = "true" ] && \
    gh pr merge --squash --delete-branch && \
    echo -e "${GREEN}  Auto-merged.${NC}"
fi

# ── Final ──────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}══════════════════════════════════════════${NC}"
echo -e "${GREEN}  All phases complete.${NC}"
echo -e "${GREEN}══════════════════════════════════════════${NC}"
echo "  Report : $REPORT_FILE"
echo "  PR     : ${PR_URL:-skipped}"
echo ""
echo "  → ./scripts/run.sh /review <PR-number> merge"
echo ""
