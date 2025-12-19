# Contributing to Cyrenza Platform

Thank you for your interest in contributing to Cyrenza Platform! This document provides guidelines and instructions for contributing to this project.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Branching Strategy](#branching-strategy)
- [Commit Conventions](#commit-conventions)
- [Code Review Process](#code-review-process)
- [Pull Request Guidelines](#pull-request-guidelines)
- [Coding Standards](#coding-standards)
- [Testing Requirements](#testing-requirements)

---

## Code of Conduct

Please read and follow our [Code of Conduct](./CODE_OF_CONDUCT.md) to ensure a welcoming environment for all contributors.

---

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 10.0.0+
- Git
- VS Code (recommended)

### Initial Setup

1. Fork the repository on GitHub
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/Cyrenza-Platform-Vite.git
   cd Cyrenza-Platform-Vite
   ```

3. Add upstream remote:
   ```bash
   git remote add upstream https://github.com/RampaiDarwin/Cyrenza-Platform-Vite.git
   ```

4. Install dependencies:
   ```bash
   pnpm install
   ```

5. Create `.env` files (see README.md for details)

6. Start development:
   ```bash
   pnpm dev
   ```

---

## Development Workflow

### 1. Sync with Upstream

Before starting work, sync your fork with upstream:

```bash
git checkout Cyrenza-Platform-Vite
git fetch upstream
git merge upstream/Cyrenza-Platform-Vite
git push origin Cyrenza-Platform-Vite
```

### 2. Create Feature Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
# or
git checkout -b docs/documentation-update
```

### 3. Make Changes

- Write clean, maintainable code
- Follow the [Style Guide](./STYLE_GUIDE.md)
- Add tests for new features
- Update documentation as needed

### 4. Test Your Changes

```bash
# Lint code
pnpm lint

# Type check
pnpm type-check

# Run tests (when available)
pnpm test

# Build to ensure no errors
pnpm build
```

### 5. Commit Changes

Follow [Commit Conventions](#commit-conventions):

```bash
git add .
git commit -m "feat(workspace): add AI Employee task delegation"
```

### 6. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 7. Create Pull Request

Go to GitHub and create a Pull Request from your fork to the main repository.

---

## Branching Strategy

### Main Branch

- **Branch**: `Cyrenza-Platform-Vite`
- **Purpose**: Main development branch
- **Protection**: Protected, requires PR approval
- **Deployment**: Deploys to production on merge

### Feature Branches

**Naming Convention**:
```
feature/feature-name       # New features
fix/bug-description        # Bug fixes
docs/documentation-topic   # Documentation updates
refactor/component-name    # Code refactoring
perf/optimization-area     # Performance improvements
chore/maintenance-task     # Maintenance tasks
```

**Examples**:
```
feature/ai-employee-chat
fix/login-redirect-issue
docs/api-integration-guide
refactor/task-execution-block
perf/workspace-canvas-rendering
chore/update-dependencies
```

### Branch Lifecycle

1. **Create** from `Cyrenza-Platform-Vite`
2. **Develop** with frequent commits
3. **Push** regularly to backup work
4. **Pull Request** when ready for review
5. **Delete** after merge

---

## Commit Conventions

We follow [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, no logic change)
- **refactor**: Code refactoring
- **perf**: Performance improvements
- **test**: Adding or updating tests
- **chore**: Maintenance tasks, dependency updates
- **ci**: CI/CD changes
- **revert**: Reverting a previous commit

### Scopes

Indicate which app or area is affected:

- `workspace` - Workspace app
- `marketing` - Marketing app
- `admin` - Admin app
- `api` - API client changes
- `ui` - UI components
- `docs` - Documentation
- `deps` - Dependencies

### Examples

```bash
# Good commits
feat(workspace): add AI Employee task delegation feature
fix(admin): resolve user list pagination bug
docs(readme): update installation instructions
refactor(ui): simplify TaskExecutionBlock component
perf(workspace): optimize canvas rendering performance
chore(deps): upgrade React to 19.1.1

# With body
feat(workspace): add real-time task status updates

Implements WebSocket connection for live task status updates.
Users now see immediate feedback when AI Employees complete tasks.

Closes #123

# Breaking changes
feat(api)!: change authentication to use Bearer tokens

BREAKING CHANGE: API now requires Bearer token authentication.
Update API_BASE_URL environment variable to new endpoint.
```

### Commit Message Rules

1. **Use imperative mood**: "add feature" not "added feature"
2. **First line ≤ 72 characters**
3. **Body wraps at 72 characters**
4. **Blank line between subject and body**
5. **Reference issues**: "Closes #123" or "Fixes #456"
6. **Explain why, not what**: Code shows what, commit explains why

---

## Code Review Process

### Submitting for Review

1. **Self-review** your changes first
2. **Write clear PR description**:
   - What changed?
   - Why did it change?
   - How to test?
   - Screenshots (if UI changes)
3. **Link related issues**
4. **Request reviewers**
5. **Ensure CI passes**

### Review Criteria

Reviewers will check for:

- **Functionality**: Does it work as intended?
- **Code Quality**: Clean, readable, maintainable
- **Style Compliance**: Follows style guide
- **Tests**: Adequate test coverage
- **Documentation**: Updated if needed
- **Performance**: No negative impact
- **Security**: No vulnerabilities introduced

### Responding to Feedback

- **Be receptive**: Reviews improve code quality
- **Ask questions**: If feedback is unclear
- **Make requested changes** in new commits
- **Re-request review** after addressing feedback
- **Thank reviewers** for their time

### Approval Process

- **1 approval required** minimum
- **All conversations resolved**
- **CI checks passing**
- **No merge conflicts**

---

## Pull Request Guidelines

### PR Title

Follow commit convention:
```
feat(workspace): add AI Employee task delegation
fix(admin): resolve user list pagination bug
```

### PR Description Template

```markdown
## Description
Brief description of what this PR does.

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## Changes Made
- List specific changes
- Be detailed but concise
- Use bullet points

## How to Test
1. Step-by-step testing instructions
2. Include any setup required
3. Mention edge cases to verify

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] My code follows the style guidelines
- [ ] I have performed a self-review
- [ ] I have commented my code where necessary
- [ ] I have updated documentation
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix/feature works
- [ ] New and existing tests pass locally
- [ ] Any dependent changes have been merged

## Related Issues
Closes #123
Relates to #456
```

### PR Size Guidelines

- **Small PRs** (< 200 lines): Preferred
- **Medium PRs** (200-500 lines): Acceptable
- **Large PRs** (> 500 lines): Break into smaller PRs if possible

### PR Lifecycle

1. **Draft PR**: Work in progress
2. **Ready for Review**: Mark as ready
3. **In Review**: Reviewers examine code
4. **Changes Requested**: Address feedback
5. **Approved**: Ready to merge
6. **Merged**: Changes integrated
7. **Deployed**: Live in production

---

## Coding Standards

See [STYLE_GUIDE.md](./STYLE_GUIDE.md) for comprehensive standards.

### Quick Reference

**TypeScript**
- Use TypeScript for all new code
- Define interfaces for all data structures
- Avoid `any` type
- Use type inference where appropriate

**React**
- Functional components only
- Use hooks (useState, useEffect, custom hooks)
- Prop destructuring in function signature
- Meaningful component and prop names

**Styling**
- Tailwind CSS utility classes
- Minimal custom CSS
- Follow minimalist design philosophy
- Black/white/gray color scheme
- No blue accents (unless explicitly required)

**File Organization**
- Group related files in folders
- Use index.ts for exports
- Keep files < 300 lines when possible
- Separate concerns (logic, UI, types)

**Naming Conventions**
- Components: `PascalCase` (e.g., `TaskExecutionBlock.tsx`)
- Hooks: `camelCase` starting with `use` (e.g., `useHomeQueries.ts`)
- Utilities: `camelCase` (e.g., `apiClient.ts`)
- Types: `PascalCase` (e.g., `AIEmployeeDetails`)
- Constants: `UPPER_SNAKE_CASE` (e.g., `API_BASE_URL`)

---

## Testing Requirements

See [TESTING.md](./TESTING.md) for comprehensive testing guide.

### Test Coverage

- **New features**: Require tests
- **Bug fixes**: Add regression tests
- **Refactors**: Ensure existing tests pass

### Test Types

1. **Unit Tests**: Test individual functions/components
2. **Integration Tests**: Test component interactions
3. **E2E Tests**: Test full user workflows

### Running Tests

```bash
# Run all tests (when available)
pnpm test

# Run tests for specific app
pnpm --filter @cyrenza/workspace test

# Run tests in watch mode
pnpm test:watch

# Generate coverage report
pnpm test:coverage
```

---

## Questions?

- **Documentation**: Check docs/ folder
- **Issues**: Create a GitHub issue
- **Discussions**: Use GitHub Discussions
- **Email**: dev@cyrenza.com

---

Thank you for contributing to Cyrenza Platform! 🚀

*Last updated: October 26, 2025*
