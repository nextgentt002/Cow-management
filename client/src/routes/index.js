import React, { Suspense } from 'react';
import { Routes as SwitchRoute, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';

//import routes
import { authProtectedRoutes, publicRoutes } from './routes';


const AuthProtected = (props) => {
    /*
      Navigate is un-auth access protected routes via url
      */
  
      if (props.isAuthProtected && !localStorage.getItem("authUser")) {
            return (
                <Navigate to={{ pathname: "/login" }} />
            );
        }
  
    return (
        <MainLayout>
            {props.children}
        </MainLayout>
    );
  };

/**
 * Main Route component
 */
const Routes = () => {

    return (
        // rendering the router with layout
            <React.Fragment>
            <Suspense fallback = {<div></div>} >
                <SwitchRoute>
                    {/* public routes */}
                    {publicRoutes.map((route, idx) =>
                        <Route 
                            path={route.path} 
                            element={route.component}
                            key={idx} 
                        />
                    )}

                    {/* private/auth protected routes */}
                    {authProtectedRoutes.map((route, idx) =>
                        <Route 
                            path={route.path} 
                            element={
                                <AuthProtected isAuthProtected={true}>
                                    {route.component}
                                </AuthProtected>
                            }
                            key={idx} 
                        />
                    )}
                </SwitchRoute>
                </Suspense>
            </React.Fragment>
    );
}

export default Routes;