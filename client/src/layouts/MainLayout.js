import React from 'react';
import LeftSidebarMenu from "./AuthLayout/LeftSidebarMenu";

const MainLayout = ({ children }) => {
  return (
    <React.Fragment>
      <div className="layout-wrapper d-lg-flex">
        <LeftSidebarMenu />
        <div className="w-100">
          {children}
        </div>
      </div>
    </React.Fragment>
  );
};

export default MainLayout; 