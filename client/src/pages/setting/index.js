import React, { useState, useEffect } from 'react';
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
    Alert
} from 'reactstrap';
import axios from 'axios';
import config from '../../config';
import avatar from '../../assets/images/users/avatar-1.jpg';


export const Setting = () => {
    const [userData, setUserData] = useState({
        name: '',
        email: '',
        title: '',
        phoneNumber: '',
        biography: '',
        avatar: null
    });
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            const response = await axios.get(`${config.API_URL}/users/profile`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setUserData(response.data);
        } catch (error) {
            showNotification('ユーザー情報の取得に失敗しました', 'error');
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        if (!userData.name || !userData.email) {
            showNotification('名前とメールアドレスは必須項目です', 'error');
            return;
        }
        setIsSubmitting(true);
        try {
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            await axios.put(`${config.API_URL}/users/profile`, userData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            showNotification('プロフィールを更新しました');
        } catch (error) {
            showNotification('プロフィールの更新に失敗しました', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            showNotification('新しいパスワードが一致しません', 'error');
            return;
        }
        try {
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            await axios.put(`${config.API_URL}/users/password`, {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            }, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            showNotification('パスワードを更新しました');
        } catch (error) {
            showNotification('パスワードの更新に失敗しました', 'error');
        }
    };

    const showNotification = (message, type = 'success') => {
        setNotification({ show: true, message, type });
        setTimeout(() => {
            setNotification({ show: false, message: '', type: 'success' });
        }, 3000);
    };

    return (
        <Container fluid className="px-4">
            {notification.show && (
                <Alert color={notification.type === 'success' ? 'success' : 'danger'}
                       className="animate__animated animate__fadeIn">
                    {notification.message}
                </Alert>
            )}
            
            <Row className="mt-3" >
                <Col lg={8} className="mx-auto">
                    <h1 className="text-center w-100" style={{ marginTop: '100px' }}>プロフィール設定</h1>
                    <div className="d-flex gap-4">
                        {/* Profile Card */}
                        <Card className="shadow-sm flex-grow-1 mt-4">
                            <CardBody>
                                <div>
                                    {/* Avatar Section */}
                                    <div className="me-4 d-flex justify-content-center">
                                        <img
                                            src={avatar}
                                            alt="Profile"
                                            className="rounded-circle"
                                            style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                                        />
                                    </div>

                                    {/* Profile Form */}
                                    <Form onSubmit={handleProfileUpdate} className="flex-grow-1">
                                        <Row>
                                            <Col md={6}>
                                                <FormGroup>
                                                    <Label>氏名</Label>
                                                    <Input
                                                        type="text"
                                                        value={userData.name}
                                                        onChange={(e) => setUserData({...userData, name: e.target.value})}
                                                        placeholder="例：山田 太郎"
                                                        required
                                                        className="mb-2"
                                                    />
                                                </FormGroup>
                                            </Col>
                                            <Col md={6}>
                                                <FormGroup>
                                                    <Label>メールアドレス</Label>
                                                    <Input
                                                        type="email"
                                                        value={userData.email}
                                                        onChange={(e) => setUserData({...userData, email: e.target.value})}
                                                        placeholder="example@email.com"
                                                        required
                                                        className="mb-2"
                                                    />
                                                </FormGroup>
                                            </Col>
                                            <Col md={6}>
                                                <FormGroup>
                                                    <Label>役職</Label>
                                                    <Input
                                                        type="text"
                                                        value={userData.title}
                                                        onChange={(e) => setUserData({...userData, title: e.target.value})}
                                                        placeholder="例：ソフトウェアエンジニア"
                                                        className="mb-2"
                                                    />
                                                </FormGroup>
                                            </Col>
                                            <Col md={6}>
                                                <FormGroup>
                                                    <Label>電話番号</Label>
                                                    <Input
                                                        type="tel"
                                                        value={userData.phoneNumber}
                                                        onChange={(e) => setUserData({...userData, phoneNumber: e.target.value})}
                                                        placeholder="例：090-1234-5678"
                                                        className="mb-2"
                                                    />
                                                </FormGroup>
                                            </Col>
                                        </Row>

                                        <FormGroup>
                                            <Label>自己紹介（任意）</Label>
                                            <Input
                                                type="textarea"
                                                value={userData.biography}
                                                onChange={(e) => setUserData({...userData, biography: e.target.value})}
                                                placeholder="自己紹介を入力してください..."
                                                rows="3"
                                                className="mb-2"
                                            />
                                            <small className="text-muted">{(userData.biography || '').length}/200 文字</small>
                                        </FormGroup>

                                        <div className="d-flex justify-content-end gap-2">
                                            <Button color="secondary" type="button" onClick={() => window.history.back()}>
                                                キャンセル
                                            </Button>
                                            <Button color="primary" type="submit" disabled={isSubmitting}>
                                                {isSubmitting ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" />
                                                        保存中...
                                                    </>
                                                ) : '変更を保存'}
                                            </Button>
                                        </div>
                                    </Form>
                                </div>
                            </CardBody>
                        </Card>

                        {/* Password Change Card */}
                        <Card className="shadow-sm mt-4" style={{ width: '350px' }}>
                            <CardBody>
                                <h5 className="mt-4">パスワード変更</h5>
                                <Form onSubmit={handlePasswordUpdate} style={{ marginTop: '80px' }}>
                                    <FormGroup>
                                        <Label>現在のパスワード</Label>
                                        <Input
                                            type="password"
                                            value={passwordData.currentPassword}
                                            onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                                            required
                                            className="mb-4"
                                        />
                                    </FormGroup>

                                    <FormGroup>
                                        <Label>新しいパスワード</Label>
                                        <Input
                                            type="password"
                                            value={passwordData.newPassword}
                                            onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                                            required
                                            className="mb-4"
                                        />
                                    </FormGroup>

                                    <FormGroup>
                                        <Label>新しいパスワード（確認）</Label>
                                        <Input
                                            type="password"
                                            value={passwordData.confirmPassword}
                                            onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                            required
                                            className="mb-4"
                                        />
                                    </FormGroup>

                                    <div className="d-flex justify-content-end" style={{ marginTop: '50px' }}>
                                        <Button color="primary" type="submit">
                                            パスワードを更新
                                        </Button>
                                    </div>
                                </Form>
                            </CardBody>
                        </Card>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default Setting;
