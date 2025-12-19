import re

print("🔧 Fixing home.service.ts syntax error...\n")

file_path = "src/services/home.service.ts"
with open(file_path, 'r') as f:
    content = f.read()

# The problem is the method is outside the object literal
# It's after line 38 (pending_tasks) but before the closing }

# Let's read it as lines and fix the structure
lines = content.split('\n')

# Find where the issue is - createTask method is outside the quick stats type
new_lines = []
skip_until = -1

for i, line in enumerate(lines):
    if skip_until > 0 and i < skip_until:
        continue
    
    # If we find the broken createTask (after pending_tasks line)
    if '// Create task (for AI chat)' in line and 'pending_tasks' in lines[i-2]:
        # This is outside the type definition, need to move it
        # Find the method end
        method_lines = []
        j = i
        while j < len(lines) and not (lines[j].strip() == '},'):
            method_lines.append(lines[j])
            j += 1
        method_lines.append(lines[j])  # Add the closing },
        skip_until = j + 1
        
        # Don't add these lines now, we'll add them later
        continue
    
    new_lines.append(line)

content = '\n'.join(new_lines)

# Now add the createTask method in the right place (in the homeService object)
# Find the getInsights method (last method) and add after it

correct_method = '''
  // Create task (for AI chat)
  async createTask(data: { content: string; attachments?: any[] }): Promise<any> {
    return (await callService('home', 'create_task', {
      title: data.content,
      description: data.content,
      attachments: data.attachments || [],
    })).data;
  },'''

# Insert before the final };
content = re.sub(
    r'(async getInsights.*?\)\.data;\s*\},)',
    r'\1' + correct_method,
    content,
    flags=re.DOTALL
)

with open(file_path, 'w') as f:
    f.write(content)

print("✅ Fixed home.service.ts structure")

# Verify
with open(file_path, 'r') as f:
    lines = f.readlines()

print("\nLast 20 lines:")
for i, line in enumerate(lines[-20:], start=len(lines)-19):
    print(f"{i:3d}: {line.rstrip()}")

