import React, { Component } from 'react';
import { UncontrolledDropdown, DropdownToggle, DropdownMenu, DropdownItem, Button, Modal, ModalHeader, ModalBody, ModalFooter, UncontrolledTooltip, Form, Label, Input, InputGroup } from 'reactstrap';
import SimpleBar from "simplebar-react";
import { withTranslation } from 'react-i18next';

// Initial contacts data
const initialContacts = [
    {
        group: "A",
        children: [{ name: "Demo" }]
    }
];

class Contacts extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modal: false,
            contacts: initialContacts
        }
        this.toggle = this.toggle.bind(this);
        this.sortContact = this.sortContact.bind(this);
    }

    toggle() {
        this.setState({ modal: !this.state.modal });
    }

    sortContact() {
        let data = this.state.contacts.reduce((r, e) => {
            try {
                let group = e.name[0];
                if (!r[group]) r[group] = { group, children: [e] }
                else r[group].children.push(e);
            } catch (error) {
                return initialContacts;
            }
            return r;
        }, {});

        let result = Object.values(data);
        this.setState({ contacts: result });
        return result;
    }

    componentDidMount() {
        this.sortContact();
    }

    render() {
        const { t } = this.props;
        return (
            <React.Fragment>
                <div>
                    <div className="p-4">
                        <div className="user-chat-nav float-end">
                            <div id="add-contact">
                                <Button type="button" color="link" onClick={this.toggle} className="text-decoration-none text-muted font-size-18 py-0">
                                    <i className="ri-user-add-line"></i>
                                </Button>
                            </div>
                            <UncontrolledTooltip target="add-contact" placement="bottom">
                                {t('Add Contact')}
                            </UncontrolledTooltip>
                        </div>
                        <h4 className="mb-4">{t('Contacts')}</h4>

                        <Modal isOpen={this.state.modal} toggle={this.toggle}>
                            <ModalHeader toggle={this.toggle}>
                                {t('Add Contact')}
                            </ModalHeader>
                            <ModalBody className="p-4">
                                <Form>
                                    <div className="mb-4">
                                        <Label className="form-label" htmlFor="addcontactemail-input">{t('Email')}</Label>
                                        <Input type="email" className="form-control" id="addcontactemail-input" placeholder="Enter Email" />
                                    </div>
                                    <div>
                                        <Label className="form-label" htmlFor="addcontact-invitemessage-input">{t('Invitation Message')}</Label>
                                        <textarea className="form-control" id="addcontact-invitemessage-input" rows="3" placeholder="Enter Message"></textarea>
                                    </div>
                                </Form>
                            </ModalBody>
                            <ModalFooter>
                                <Button type="button" color="link" onClick={this.toggle}>{t('Close')}</Button>
                                <Button type="button" color="primary">{t('Invite Contact')}</Button>
                            </ModalFooter>
                        </Modal>

                        <div className="search-box chat-search-box">
                            <InputGroup>
                                <Button color="link" className="text-decoration-none text-muted pr-1" type="button">
                                    <i className="ri-search-line search-icon font-size-18"></i>
                                </Button>
                                <Input type="text" className="form-control bg-light" placeholder={t('Search users..')} />
                            </InputGroup>
                        </div>
                    </div>

                    <SimpleBar style={{ maxHeight: "100%" }} className="p-4 chat-message-list chat-group-list">
                        {this.state.contacts.map((contact, key) => (
                            <div key={key} className={key === 0 ? "" : "mt-3"}>
                                <div className="p-3 fw-bold text-primary">
                                    {contact.group}
                                </div>
                                <ul className="list-unstyled contact-list">
                                    {contact.children.map((child, childKey) => (
                                        <li key={childKey}>
                                            <div className="d-flex align-items-center">
                                                <div className="flex-grow-1">
                                                    <h5 className="font-size-14 m-0">{child.name}</h5>
                                                </div>
                                                <UncontrolledDropdown>
                                                    <DropdownToggle tag="a" className="text-muted">
                                                        <i className="ri-more-2-fill"></i>
                                                    </DropdownToggle>
                                                    <DropdownMenu className="dropdown-menu-end">
                                                        <DropdownItem>{t('Share')} <i className="ri-share-line float-end text-muted"></i></DropdownItem>
                                                        <DropdownItem>{t('Block')} <i className="ri-forbid-line float-end text-muted"></i></DropdownItem>
                                                        <DropdownItem>{t('Remove')} <i className="ri-delete-bin-line float-end text-muted"></i></DropdownItem>
                                                    </DropdownMenu>
                                                </UncontrolledDropdown>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </SimpleBar>
                </div>
            </React.Fragment>
        );
    }
}

export default withTranslation()(Contacts);