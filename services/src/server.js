import app from './app.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('testing');
  console.log(`Server is running on port ${PORT}`);
});
