import get from './get.js';
import documentUrl from './document_url.js';
import post from './post.js';
import del from './delete.js';

// No PUT: to replace a file, upload a new one and delete the old one.
export default function register(app) {
  post(app);
  get(app);
  documentUrl(app);
  del(app);
}
