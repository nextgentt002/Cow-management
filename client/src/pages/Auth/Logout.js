import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Logout = () => {
    const navigate = useNavigate();

    useEffect(() => {
        // Clear local storage
        localStorage.removeItem('authUser');
        // Redirect to login
        navigate('/login');
    }, [navigate]);

    return null;
};

export default Logout; 