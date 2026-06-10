import React, { Component } from 'react';

class NonAuth extends Component {
    constructor(props) {
        super(props);
        this.state={};
    }
    

    componentDidMount(){
        var getLayoutMode = localStorage.getItem("layoutMode");
        if (getLayoutMode) {    
            this.props.changeLayoutMode(getLayoutMode);
        } else {
            this.props.changeLayoutMode(this.props.layoutMode);
        }
    }
    render() {
        return <React.Fragment>
            {this.props.children}
        </React.Fragment>;
    }
}

export default NonAuth;