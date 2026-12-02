import get from './get.js';
import post from './post.js';

// History table: POST (bulk) and GET only — never updated or deleted.
export default function register(app) {
  post(app);
  get(app);
}
