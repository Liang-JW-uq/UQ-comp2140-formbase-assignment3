// client side: /apis/record.api.js
import axios from "axios";
import Constants from "expo-constants";

const API_BASE = `${Constants.expoConfig.extra.apiBaseUrl}/records`;

const recordApi = {
    getByFormId: async (formId) => {
      try {
          const res = await axios.get(`${API_BASE}/form/${formId}`);
          return res.data || [];
      } 
      catch (err) {
        // console.error("error:", err);
        throw err;
      }
    },

    getById: async (id) => {
        try {
          const res = await axios.get(`${API_BASE}/${id}`);
          return res.data;
        } 
        catch (err) {
          // console.error(`error ${id}:`, err);
          throw err;
        }
    },

    insert: async (recordData) => {
        try {
            const res = await axios.post(API_BASE, recordData);
            return res.data;
        } 
        catch (err) {
          // console.error("error:", err);
          throw err;
        }
    },

    update: async (recordData) => {
        try {
            const res = await axios.put(API_BASE, recordData);
            return res.data;
        } 
        catch (err) {
            // console.error("error:", err);
            throw err;
        }
    },

    remove: async (id) => {
        try {
            const res = await axios.delete(`${API_BASE}/${id}`);
            return res.data;
        } 
        catch (err) {
            // console.error(`error ${id}:`, err);
            throw err;
        }
    },

    filter: async (formId, filters, logic = "AND") => {
        try {
            const res = await axios.post(`${API_BASE}/filter/form/${formId}`, {
                formId,
                filters,
                logic
            });
            
            return res.data;
        } 
        catch (err) {
            // console.error("error:", err);
            throw err;
        }
    }
};

export default recordApi;
