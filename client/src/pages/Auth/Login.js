import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, CardBody, FormGroup, Form, Input, Button, FormFeedback, Label, InputGroup, Alert } from 'reactstrap';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import config from '../../config';
//Import Images
import logodark from "../../assets/images/logo-dark.png";
import logolight from "../../assets/images/logo-light.png";

/**
 * Login component
 * @param {*} props 
 */
const Login = () => {
    const navigate = useNavigate();
    const [error, setError] = useState(null);
    const [user, setUser] = useState(null);
    // validation
    const formik = useFormik({
        initialValues: {
            email: 'kimura@gmail.com',
            password: 'password'
        },
        validationSchema: Yup.object({
            email: Yup.string().required('ユーザー名を入力してください'),
            password: Yup.string().required('パスワードを入力してください')
        }),
        onSubmit: async (values) => {
            await axios.post(`${config.API_URL}/users/login`, values)
            .then((response) => {
                navigate('/dashboard');
                localStorage.setItem('authUser', JSON.stringify(response.data));
                setUser(response.data);
            })
            .catch((error) => {
                setError(error.response?.data?.message || error.message);
            });
            // TODO: Implement your login logic here
        },
    });
    
    document.title = "ログイン | 牛の繁殖管理台帳"

    return (
        <React.Fragment>

            <div className="account-pages my-5 pt-sm-5">
                <Container>
                    <Row className="justify-content-center">
                        <Col md={8} lg={6} xl={5} >
                            <div className="text-center mb-2">
                                <Link to="/" className="auth-logo mb-2 d-block">
                                    <img src={logodark} alt="" height="160" className="logo logo-dark" style={{ borderRadius: '200px' }} />
                                    <img src={logolight} alt="" height="160" className="logo logo-light" style={{ borderRadius: '200px' }} />
                                </Link>

                                <h3>牛の繁殖管理台帳</h3>
                                <p className="text-muted mb-4">ログインしてください</p>

                            </div>

                            {error && error ? (
                                <Alert color="danger">
                                    <div>{error}</div>
                                </Alert>
                            ) : null}

                            {user && user ? (
                                <Alert color="success">
                                    <div>ログインしました</div>
                                </Alert>
                            ) : null}

                            <Card>
                                <CardBody className="p-4">
                                    <div className="p-3">

                                        <Form onSubmit={formik.handleSubmit}>

                                            <div className="mb-3">
                                                <Label className="form-label">ご利用者ID</Label>
                                                <InputGroup className="mb-3 bg-soft-light rounded-3">
                                                    <span className="input-group-text text-muted" id="basic-addon3">
                                                        <i className="ri-user-2-line"></i>
                                                    </span>
                                                    <Input
                                                        type="text"
                                                        id="email"
                                                        name="email"
                                                        className="form-control form-control-lg border-light bg-soft-light"
                                                        placeholder="メールアドレスを入力してください"
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                        value={formik.values.email}
                                                        invalid={formik.touched.email && formik.errors.email ? true : false}
                                                    />
                                                    {formik.touched.email && formik.errors.email ? (
                                                        <FormFeedback type="invalid">{formik.errors.email}</FormFeedback>
                                                    ) : null}
                                                </InputGroup>
                                            </div>

                                            <FormGroup className="mb-4">
                                                <div className="float-end">
                                                    <Link to="/forget-password" className="text-muted font-size-13">パスワードを忘れた方はこちら</Link>
                                                </div>
                                                <Label className="form-label">パスワード</Label>
                                                <InputGroup className="mb-3 bg-soft-light rounded-3">
                                                    <span className="input-group-text text-muted">
                                                        <i className="ri-lock-2-line"></i>
                                                    </span>
                                                    <Input
                                                        type="password"
                                                        id="password"
                                                        name="password"
                                                        className="form-control form-control-lg border-light bg-soft-light"
                                                        placeholder="パスワードを入力してください"
                                                        onChange={formik.handleChange}
                                                        onBlur={formik.handleBlur}
                                                        value={formik.values.password}
                                                        invalid={formik.touched.password && formik.errors.password ? true : false}
                                                    />
                                                    {formik.touched.password && formik.errors.password ? (
                                                        <FormFeedback type="invalid">{formik.errors.password}</FormFeedback>
                                                    ) : null}

                                                </InputGroup>
                                            </FormGroup>

                                            <div className="form-check mb-4">
                                                <Input type="checkbox" className="form-check-input" id="remember-check" />
                                                    <Label className="form-check-label" htmlFor="remember-check">ログイン状態を保持する</Label>
                                                </div>

                                            <div className="d-grid">
                                                <Button color="primary" block className=" waves-effect waves-light" type="submit">ユーザーログイン</Button>
                                            </div>

                                        </Form>
                                    </div>
                                </CardBody>
                            </Card>

                            <div className="mt-2 text-center">
                                <p>新規登録は<Link to="/register" className="font-weight-medium text-primary"> こちら </Link> </p>
                                <p>© {new Date().getFullYear()}牛の繁殖管理台帳   作成者：中村貴志</p>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </div>
        </React.Fragment>
    )
}

export default Login;