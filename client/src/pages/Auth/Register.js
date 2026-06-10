import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
    Container,
    Row,
    Col,
    Card,
    CardBody,
    Form,
    FormGroup,
    Label,
    Input,
    Button,
    Alert,
    InputGroup
} from 'reactstrap';
import config from '../../config';

//Import Images
import logodark from "../../assets/images/logo-dark.png";
import logolight from "../../assets/images/logo-light.png";

const Register = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [error, setError] = useState(null);

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: {
            username: 'Kimura',
            email: 'kimura@gmail.com',
            password: 'password'
        },
        validationSchema: Yup.object({
            username: Yup.string().required('必須'),
            email: Yup.string().email('正しいメールアドレスを入力してください').required('必須'),
            password: Yup.string()
                .required('必須')
                .min(6, 'パスワードは6文字以上で入力してください')
        }),
        onSubmit: async (values) => {
            try {
                const response = await axios.post(`${config.API_URL}/users/register`, {
                    name: values.username,
                    email: values.email,
                    password: values.password
                });
                localStorage.setItem('authUser', JSON.stringify(response.data));
                setUser(response.data);
                navigate('/login');
            } catch (error) {
                setError(error.response?.data?.message || error.message);
            }
        },
    });

    document.title = "新規登録 | 牛の繁殖管理台帳"

    return (
        <React.Fragment>
            <div className="account-pages my-5 pt-sm-5">
                <Container>
                    <Row className="justify-content-center">
                        <Col md={8} lg={6} xl={5}>
                            <div className="text-center mb-4">
                                <Link to="/" className="auth-logo mb-2 d-block">
                                    <img src={logodark} alt="" height="160" className="logo logo-dark" style={{ borderRadius: '200px' }} />
                                    <img src={logolight} alt="" height="160" className="logo logo-light" style={{ borderRadius: '200px' }} />
                                </Link>

                                <h4>新規登録</h4>
                                <p className="text-muted mb-4">牛の繁殖管理台帳のアカウントを作成してください。</p>
                            </div>
                            <Card>
                                <CardBody className="p-4">
                                    <Form
                                        onSubmit={formik.handleSubmit}
                                    >
                                        {user && user ? (
                                            <Alert color="success">
                                                新規登録が完了しました
                                            </Alert>
                                        ) : null}

                                        {error && error ? (
                                            <Alert color="danger">
                                                <div>{error}</div>
                                            </Alert>
                                        ) : null}
                                        <div className="mb-3">
                                            <Label className="form-label">メールアドレス</Label>
                                            <InputGroup className="input-group bg-soft-light rounded-3 mb-3">
                                                <span className="input-group-text text-muted">
                                                    <i className="ri-mail-line"></i>
                                                </span>
                                                <Input
                                                    type="text"
                                                    id="email"
                                                    name="email"
                                                    value={formik.values.email}
                                                    onChange={formik.handleChange}
                                                    className="form-control form-control-lg bg-soft-light border-light"
                                                    placeholder="メールアドレスを入力してください"
                                                />
                                            </InputGroup>
                                        </div>

                                        <div className="mb-3">
                                            <Label className="form-label">ユーザー名</Label>
                                            <InputGroup className="mb-3 bg-soft-light input-group-lg rounded-lg">
                                                <span className="input-group-text border-light text-muted">
                                                    <i className="ri-user-2-line"></i>
                                                </span>
                                                <Input
                                                    type="text"
                                                    id="username"
                                                    name="username"
                                                    value={formik.values.username}
                                                    onChange={formik.handleChange}
                                                    className="form-control form-control-lg bg-soft-light border-light"
                                                    placeholder="ユーザー名を入力してください"
                                                />
                                            </InputGroup>
                                        </div>

                                        <FormGroup className="mb-4">
                                            <Label className="form-label">パスワード</Label>
                                            <InputGroup className="mb-3 bg-soft-light input-group-lg rounded-lg">
                                                <span className="input-group-text border-light text-muted">
                                                    <i className="ri-lock-2-line"></i>
                                                </span>
                                                <Input
                                                    type="password"
                                                    id="password"
                                                    name="password"
                                                    value={formik.values.password}
                                                    onChange={formik.handleChange}
                                                    className="form-control form-control-lg bg-soft-light border-light"
                                                    placeholder="パスワードを入力してください"
                                                />

                                            </InputGroup>
                                        </FormGroup>


                                        <div className="d-grid">
                                            <Button color="primary" block className=" waves-effect waves-light" type="submit">
                                                新規登録</Button>
                                        </div>
                                    </Form>
                                </CardBody>
                            </Card>

                            <div className="mt-2 text-center">
                                <p>アカウントをお持ちの方は<Link to="/login" className="font-weight-medium text-primary"> ログイン </Link> </p>
                                <p>© {new Date().getFullYear()} 牛の繁殖管理台帳. </p>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </div>
        </React.Fragment>
    )
}

export default Register;
