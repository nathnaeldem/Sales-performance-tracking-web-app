import axios from 'axios';
import { ENDPOINT } from './auth';

export const getAnalyticsReport = (start_date, end_date) => {
  return axios.post(
    `${ENDPOINT}?action=getAnalyticsAndReports`,
    {},
    {
      params: { start_date, end_date },
    }
  );
};
