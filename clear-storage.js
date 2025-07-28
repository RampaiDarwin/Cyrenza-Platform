
// Clear task store data
localStorage.removeItem('task-store');
console.log('Task store localStorage cleared');
// Also clear any other potential localStorage keys
Object.keys(localStorage).forEach(key => {
  if (key.includes('task')) {
    localStorage.removeItem(key);
    console.log('Cleared:', key);
  }
});
location.reload();
