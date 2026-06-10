import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, CardBody, FormGroup, Form, Input, Button, Label, InputGroup } from 'reactstrap';

import logodark from "../../assets/images/logo-dark.png";
import logolight from "../../assets/images/logo-light.png";

const ForgetPassword = () => {
    const [email, setEmail] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
    };

    return (
        <React.Fragment>
            <div className="account-pages my-5 pt-sm-5">
                <Container>
                    <Row className="justify-content-center">
                        <Col md={8} lg={6} xl={5}>
                            <div className="text-center mb-4">
                                <Link to="/" className="auth-logo mb-5 d-block">
                                    <img src={logodark} alt="" height="160" className="logo logo-dark" style={{ borderRadius: '200px' }} />
                                    <img src={logolight} alt="" height="160" className="logo logo-light" style={{ borderRadius: '200px' }} />
                                </Link>

                                <h4>パスワードをお忘れですか？</h4>
                                <p className="text-muted mb-4">メールアドレスを入力してください</p>
                            </div>

                            <Card>
                                <CardBody className="p-4">
                                    <Form onSubmit={handleSubmit}>
                                        <FormGroup className="mb-4">
                                            <Label className="form-label">メールアドレス</Label>
                                            <InputGroup className="mb-3 bg-soft-light rounded-3">
                                                <span className="input-group-text border-light text-muted">
                                                    <i className="ri-mail-line"></i>
                                                </span>
                                                <Input
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    placeholder="メールアドレスを入力してください"
                                                />
                                            </InputGroup>
                                        </FormGroup>

                                        <div className="d-grid">
                                            <Button color="primary" block className="waves-effect waves-light" type="submit">
                                                リセット
                                            </Button>
                                        </div>
                                    </Form>
                                </CardBody>
                            </Card>

                            <div className="mt-5 text-center">
                                <p>アカウントをお持ちの方は <Link to="/login" className="font-weight-medium text-primary">ログイン</Link></p>
                                <p>© {new Date().getFullYear()} 牛の繁殖管理台帳.</p>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </div>
        </React.Fragment>
    );
};

export default ForgetPassword;