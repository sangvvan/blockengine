#!/usr/bin/env bash
# scripts/load-skills.sh
#
# Reads .agent/skills/ files based on PROJECT_TYPE and agent role.
# Outputs a single string of skill content to pass into agent prompts.
#
# Usage (inside other scripts):
#   source scripts/load-skills.sh
#   BA_SKILLS=$(load_skills "ba")
#   ARCH_SKILLS=$(load_skills "architect")
#   IOS_SKILLS=$(load_skills "ios")

SKILLS_DIR=".agent/skills"
AGENTS_DIR=".agent/agents"

load_agent() {
  local ROLE="$1"
  local FILE="$AGENTS_DIR/${ROLE}.md"
  if [ -f "$FILE" ]; then
    cat "$FILE"
  else
    echo "# Agent: $ROLE (no agent file found at $FILE)"
  fi
}

load_skills() {
  local ROLE="$1"
  local TYPE="${PROJECT_TYPE:-ios+backend}"
  local OUTPUT=""

  # ── Core skills — always loaded ──────────────────────────────
  for skill in git traceability pr; do
    local F="$SKILLS_DIR/core/${skill}.md"
    [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
  done

  # ── Role-specific skills ──────────────────────────────────────
  case "$ROLE" in
    ios)
      local F="$SKILLS_DIR/ios/swiftui.md"
      [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
      local F2="$SKILLS_DIR/core/design-system.md"
      [ -f "$F2" ] && OUTPUT="${OUTPUT}\n\n$(cat $F2)"
      ;;
    ios+payment)
      for skill in swiftui payment; do
        local F="$SKILLS_DIR/ios/${skill}.md"
        [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
      done
      local F2="$SKILLS_DIR/core/design-system.md"
      [ -f "$F2" ] && OUTPUT="${OUTPUT}\n\n$(cat $F2)"
      ;;
    backend)
      for skill in fastapi postgres; do
        local F="$SKILLS_DIR/backend/${skill}.md"
        [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
      done
      # Web projects use Remix + Micro ORM instead
      if echo "$TYPE" | grep -q "web"; then
        local F="$SKILLS_DIR/backend/remix-microorm.md"
        [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
      fi
      ;;
    embedded)
      for skill in c-conventions rtos hardware-qa; do
        local F="$SKILLS_DIR/embedded/${skill}.md"
        [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
      done
      ;;
    qa)
      # QA loads skills based on project type
      if echo "$TYPE" | grep -q "ios"; then
        local F="$SKILLS_DIR/ios/swiftui.md"
        [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
      fi
      if echo "$TYPE" | grep -q "backend"; then
        # web+backend: load remix-sql instead of fastapi
        if echo "$TYPE" | grep -q "web"; then
          local F="$SKILLS_DIR/backend/remix-sql.md"
          [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
        fi
        local F="$SKILLS_DIR/backend/fastapi.md"
        [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
      fi
      if echo "$TYPE" | grep -q "embedded"; then
        local F="$SKILLS_DIR/embedded/hardware-qa.md"
        [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
      fi
      ;;
    architect|ba|review|devops|design)
      # These agents load all skills for the project type
      # Design agent also loads core/design-system + platform-specific design skill
      if [ "$ROLE" = "design" ]; then
        local F="$SKILLS_DIR/core/design-system.md"
        [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"

        # Load platform-specific design skill based on PLATFORM config
        local PLATFORM_SKILL="$SKILLS_DIR/design/${PLATFORM:-ios}.md"
        if [ -f "$PLATFORM_SKILL" ]; then
          OUTPUT="${OUTPUT}\n\n$(cat $PLATFORM_SKILL)"
        fi
      fi
      if echo "$TYPE" | grep -q "ios"; then
        local F="$SKILLS_DIR/ios/swiftui.md"
        [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
      fi
      if echo "$TYPE" | grep -q "backend"; then
        # web+backend: load remix-sql instead of fastapi
        if echo "$TYPE" | grep -q "web"; then
          local F="$SKILLS_DIR/backend/remix-sql.md"
          [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
        fi
        for skill in fastapi postgres; do
          local F="$SKILLS_DIR/backend/${skill}.md"
          [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
        done
      fi
      if echo "$TYPE" | grep -q "embedded"; then
        local F="$SKILLS_DIR/embedded/c-conventions.md"
        [ -f "$F" ] && OUTPUT="${OUTPUT}\n\n$(cat $F)"
      fi
      ;;
  esac

  echo -e "$OUTPUT"
}

build_prompt() {
  local ROLE="$1"
  local TASK="$2"

  local AGENT_DEF
  AGENT_DEF=$(load_agent "$ROLE")

  local SKILLS
  SKILLS=$(load_skills "$ROLE")

  echo "=== AGENT DEFINITION ===
$AGENT_DEF

=== SKILLS ===
$SKILLS

=== TASK ===
$TASK"
}

# Export functions for use in other scripts
export -f load_agent load_skills build_prompt
