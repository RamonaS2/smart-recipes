import 'dotenv/config';
import app from './app';
app.listen(Number(process.env.PORT || 3001));
