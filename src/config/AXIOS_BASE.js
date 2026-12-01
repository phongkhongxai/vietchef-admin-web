import axios from 'axios';
import { API_ORIGIN } from './origin';
export default axios.create({ baseURL: API_ORIGIN + '/no-auth' });
