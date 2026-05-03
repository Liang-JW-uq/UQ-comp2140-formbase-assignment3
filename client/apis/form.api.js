import axios from "axios";
import Constants from "expo-constants";

const API_BASE = `${Constants.expoConfig.extra.apiBaseUrl}/forms`;

const formRepo = {
    get: async () => {
        try {
          const res = await axios.get(`${API_BASE}`);
          return res.data;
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

    insert: async (formData) => {
        try {
            const res = await axios.post(`${API_BASE}`, formData);
            return res.data;
        } 
        catch (err) {
            // console.error(`error:`, err);
            throw err;
        }
    },

    update: async (formData) => {
        try {
            const res = await axios.put(`${API_BASE}`, formData);
            return res.data;
        } 
        catch (err) {
            // console.error("error :", err);
            throw err;
        }
    },

    remove: async (formId) => {
        try {
            const res = await axios.delete(`${API_BASE}/${formId}`);
            return res.data;
        } 
        catch (err) {
            // console.error("error:", err);
            throw err;
        }
    },
};

export default formRepo;
