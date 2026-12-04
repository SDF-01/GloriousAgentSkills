# SORTIE SCENE DECOMPOSITION PLAN

## Objective
Decompose the `SortieScene.ts`, `hangar-chrome.ts`, and `task-presentation.ts` files into modular components under the `src/game/` directory. This will enhance maintainability, readability, and testability of the hangar/MX training UI code.

## Proposed Modules
1. **src/game/hangar-layout-helpers.ts**
   - Functions related to hangar layout calculations and management.

2. **src/game/marker-finding.ts**
   - Functions related to identifying and managing markers within the hangar.

3. **src/game/tray-chrome.ts**
   - Functions related to tray and chrome UI components.

4. **src/game/briefing-presentation.ts**
   - Functions related to briefing presentation and management.

## Decomposition Steps

### Step 1: Initial Setup
1. **Create New Modules:**
   - `src/game/hangar-layout-helpers.ts`
   - `src/game/marker-finding.ts`
   - `src/game/tray-chrome.ts`
   - `src/game/briefing-presentation.ts`

2. **Initialize Modules:**
   - Create empty files for each module.
   - Add basic module headers and exports.

### Step 2: Transfer Code
1. **Identify Functions:**
   - Review `SortieScene.ts`, `hangar-chrome.ts`, and `task-presentation.ts`.
   - Group functions based on their concerns (e.g., layout, marker finding, tray/chrome, briefing).

2. **Transfer Functions:**
   - Move identified functions to the appropriate module files.
   - Ensure proper imports and exports between modules.

### Step 3: Update References
1. **Update `SortieScene.ts`:**
   - Import and use functions from the new modules.
   - Replace inline functions with calls to the new module functions.

2. **Update Other References:**
   - Ensure all other files that reference the moved functions are updated to use the new module paths.

### Step 4: Type Checking and Testing
1. **Run Type Checking:**
   - Execute `npm run typecheck` to ensure there are no type mismatches or errors in the code.

2. **Run Tests:**
   - Execute `npm test` to ensure all tests pass and the application behaves as expected.

### Step 5: Review and Refactor
1. **Code Review:**
   - Conduct a review of the decomposed modules to ensure clarity and correctness.

2. **Refactor if Necessary:**
   - Make any necessary refactoring to improve code quality and maintainability.

## Acceptance Criteria
- **Modules:** At least 4 modules under `src/game/` that match real concerns in `SortieScene`.
- **Ordered Steps:** Each step includes npm test and typecheck gates.
- **No Physics/AI Modules:** Ensure no Physics or AI modules are invented that do not match the file contents.

## Conclusion
By following this plan, the `SortieScene.ts`, `hangar-chrome.ts`, and `task-presentation.ts` files will be effectively decomposed into modular components, improving the overall structure and maintainability of the hangar/MX training UI code.