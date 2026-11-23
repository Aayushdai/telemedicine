import express from "express";

const app = express();
app.use(express.json());

const user = {
  name: 'pujan',
};
console.log('how are you?');

export default app;