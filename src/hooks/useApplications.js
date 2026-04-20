import { useApplicationContext } from '../context/ApplicationContext';

export const useApplications = () => {
    const context = useApplicationContext();
    return context;
};
