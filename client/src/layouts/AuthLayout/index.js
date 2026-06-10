import React, { Component } from 'react';

//Import Components
import LeftSidebarMenu from "./LeftSidebarMenu";

class Index extends Component {
    constructor(props) {
        super(props);
        this.state={};
    }
    

    componentDidMount(){
        var getLayoutMode = localStorage.getItem("layoutMode");
        this.props.changeLayoutMode(getLayoutMode);
        if (getLayoutMode) {
            this.props.changeLayoutMode(getLayoutMode);
        } else {
            this.props.changeLayoutMode(this.props.layout.layoutMode);
        }

        // let currentage = this.capitalizeFirstLetter(this.props.router.location.pathname);

        //set document title according to page path name
        // document.title = currentage + " | Chatvia - Responsive Bootstrap 5 Admin Dashboard";
    }
    
    render() {
        return (
            <React.Fragment>
                <div className="layout-wrapper d-lg-flex">
                    {/* left sidebar menu */}
                    <LeftSidebarMenu />
                        {/* render page content */}
                        {this.props.children}
                </div>
            </React.Fragment>
        );
    }
}

export default Index;