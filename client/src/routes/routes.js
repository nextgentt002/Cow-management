import React from "react";
import { Navigate } from "react-router-dom";

// lazy load all the views  
// const Dashboard = React.lazy(() => import("../pages/dashboard/index"));
// auth
const Login = React.lazy(() => import("../pages/Auth/Login"));
const Logout = React.lazy(() => import("../pages/Auth/Logout"));
const ForgetPassword = React.lazy(() => import("../pages/Auth/ForgetPassword"));
const Register = React.lazy(() => import("../pages/Auth/Register"));
const EachInput = React.lazy(() => import("../pages/eachInput/index"));
const EachOutput = React.lazy(() => import("../pages/eachOutput/index"));
const Setting = React.lazy(() => import("../pages/setting/index"));
// declare all routes
const authProtectedRoutes = [
  // { path: "/dashboard", component: <Dashboard /> },
  { path: "/", exact: true, component: <Navigate to="/input" /> },
  { path: "/input", component: <EachInput /> },
  { path: "/output", component: <EachOutput /> },
  { path: "/settings", component: <Setting /> },
  { path: "*", component: <Navigate to="/input" /> },
];

const publicRoutes = [
  { path: "/logout", component: <Logout /> },
  { path: "/login", component: <Login /> },
  { path: "/forget-password", component: <ForgetPassword /> },
  { path: "/register", component: <Register /> },
];

export { authProtectedRoutes, publicRoutes };
