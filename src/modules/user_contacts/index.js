import get from './get.js';
import post from './post.js';
import del from './delete.js';

// Bulk by parent id (user_id): POST replaces, GET and DELETE by user_id. No PUT.
export default function register(app) {
  post(app);
  get(app);
  del(app);
}
