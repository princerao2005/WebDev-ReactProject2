import axios from 'axios';

export const fetchJobs = async () => {
    try {
        const response = await axios.get("https://dummyjson.com/products");
        return response.data.products;
    } catch (error) {
        console.error("Error fetching jobs API:", error);
        return [];
    }
};
