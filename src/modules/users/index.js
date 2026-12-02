import get from './get.js';
import post from './post.js';
import put from './put.js';
import del from './delete.js';
import login from './login.js';
import logout from './logout.js';
import resetPassword from './reset_password.js';

// One file per HTTP method, plus the auth actions.
export default function register(app) {
  login(app);
  logout(app);
  resetPassword(app);
  post(app);
  get(app);
  put(app);
  del(app);
}
