import React, { useState } from 'react';
import { Link } from "react-router-dom";
import { Dropdown, DropdownMenu, DropdownItem, DropdownToggle } from "reactstrap";

//Import Images
import avatar1 from "../../assets/images/users/avatar-1.jpg";
import logo from "../../assets/images/logo-dark.png";

const LeftSidebarMenu = () => {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const toggle = () => setDropdownOpen(!dropdownOpen);

    return (
        <div className="side-menu flex-lg-column me-lg-1">
            <Link to="/dashboard" className="logo-box d-flex justify-content-center mt-3">
                <img src={logo} alt="logo" className="logo " style={{ width: '80%', height: 'auto' }} />
            </Link>
            
            <div className="flex-lg-column my-auto">
                <ul className="nav nav-pills side-menu-nav justify-content-center" role="tablist">
                    <li className="nav-item">
                        <Link to="/input" className="nav-link" title="個体基本情報の入力画面">
                            <i className="ri-file-list-line"></i>
                        </Link>
                    </li>
                    <li className="nav-item">
                        <Link to="/output" className="nav-link" title="出力条件の入力画面">
                            <i className="ri-download-line"></i>
                        </Link>
                    </li>
                    <li className="nav-item">
                        <Link to="/settings" className="nav-link" title="設定">
                            <i className="ri-settings-2-line"></i>
                        </Link>
                    </li>
                    <li className="nav-item dropdown profile-user-dropdown d-inline-block d-lg-none">
                        <button className="nav-link" onClick={toggle}>
                            <img src={avatar1} alt="" className="profile-user rounded-circle" />
                        </button>
                    </li>
                </ul>
            </div>

            <div className="flex-lg-column d-none d-lg-block">
                <ul className="nav side-menu-nav justify-content-center">
                    <li className="nav-item">
                        <Dropdown isOpen={dropdownOpen} toggle={toggle}>
                            <DropdownToggle tag="a" className="nav-link" role="button">
                                <img src={avatar1} alt="" className="profile-user rounded-circle" />
                            </DropdownToggle>
                            <DropdownMenu>
                                <DropdownItem tag={Link} to="/profile">
                                    <i className="ri-user-line align-middle me-1"></i>プロフィール
                                </DropdownItem>
                                <DropdownItem tag={Link} to="/settings">
                                    <i className="ri-settings-3-line align-middle me-1"></i>設定
                                </DropdownItem>
                                <DropdownItem tag={Link} to="/logout">
                                    <i className="ri-logout-box-r-line align-middle me-1"></i>ログアウト
                                </DropdownItem>
                            </DropdownMenu>
                        </Dropdown>
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default LeftSidebarMenu;