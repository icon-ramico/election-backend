import get from './get.js';
import post from './post.js';
import put from './put.js';
import del from './delete.js';
import patch from './patch.js';

// One file per HTTP method.
export default function register(app) {
  post(app);
  get(app);
  put(app);
  del(app);
  patch(app);
}
