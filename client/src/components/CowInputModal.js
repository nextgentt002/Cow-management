import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Form, FormGroup, Label, Input,} from 'reactstrap';
import axios from 'axios';
import config from '../config';

const CowInputModal = ({ isOpen, toggle, onSave, initialData, isEditing }) => {
    const [cowData, setCowData] = useState({
        fullId: '',
        shortId: '',
        name: '',
        birthDate: '',
        parityNumber: 0
    });
    
    // Add error state
    const [errors, setErrors] = useState({});

    // Add useEffect to populate form when initialData changes
    useEffect(() => {
        if (initialData) {
            setCowData(initialData);
        }
    }, [initialData]);

    // Add validation function
    const validateForm = () => {
        const newErrors = {};
        
        if (!cowData.fullId || cowData.fullId.length !== 12) {
            newErrors.fullId = '個体識別番号（10桁）は必須です';
        }
        
        if (!cowData.name) {
            newErrors.name = '名前は必須です';
        }
        
        if (!cowData.birthDate) {
            newErrors.birthDate = '生年月日は必須です';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === 'fullId') {
            // Format the full ID as 12345-6789-0
            const formatted = value.replace(/[^\d]/g, '')
                .slice(0, 10)
                .replace(/(\d{5})(\d{4})?(\d{1})?/, (_, p1, p2, p3) => {
                    let result = p1;
                    if (p2) result += '-' + p2;
                    if (p3) result += '-' + p3;
                    return result;
                });
            setCowData(prev => ({
                ...prev,
                fullId: formatted,
                shortId: formatted.slice(-5)
            }));
        } else {
            setCowData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleSave = async () => {
        if (!validateForm()) {
            return;
        }

        try {
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            let response;
            
            if (isEditing) {
                response = await axios.put(`${config.API_URL}/cows/${initialData._id}`, cowData, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (onSave) onSave(response.data);
                setCowData({fullId: '', shortId: '', name: '', birthDate: '', parityNumber: 0});
                toggle();
            } else {
                response = await axios.post(`${config.API_URL}/cows`, cowData, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (onSave) onSave(response.data);
                setCowData({fullId: '', shortId: '', name: '', birthDate: '', parityNumber: 0});
                toggle();
            }
        } catch (error) {
            console.error('Error saving cow:', error);
            alert('牛の情報の保存中にエラーが発生しました。');
        }
    };

    // Update modal title based on mode
    const modalTitle = isEditing ? '牛の情報を編集' : '新規牛の登録';

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="lg" contentClassName="modal-background" style={{ marginTop: '100px' }}>
            <ModalHeader toggle={toggle} className="modal-background" style={{ backgroundColor: '#f8f9fa', borderBottom: '1px solid #dee2e6' }}>
                {modalTitle}
            </ModalHeader>
            <ModalBody className="modal-background" style={{ backgroundColor: '#f8f9fa', padding: '20px' }}>
                <Form>
                    <FormGroup>
                        <Label className="fw-bold">牛の個体識別番号（10桁）<span className="text-danger">*</span></Label>
                        <Input
                            type="text"
                            name="fullId"
                            value={cowData.fullId}
                            onChange={handleInputChange}
                            placeholder="12345-6789-0"
                            maxLength="12"
                            invalid={!!errors.fullId}
                            style={{
                                backgroundColor: '#ffffff',
                                border: '1px solid #ced4da',
                                borderRadius: '4px',
                                padding: '8px 12px'
                            }}
                        />
                        {errors.fullId && <div className="text-danger small mt-1">{errors.fullId}</div>}
                        <small className="text-muted">例: 12345-6789-0</small>
                    </FormGroup>
                    <FormGroup>
                        <Label className="fw-bold">個体識別番号（下5桁）</Label>
                        <Input
                            type="text"
                            name="shortId"
                            value={cowData.shortId}
                            readOnly
                            placeholder="下5桁は自動入力されます"
                            style={{
                                backgroundColor: '#e9ecef',
                                border: '1px solid #ced4da',
                                borderRadius: '4px',
                                padding: '8px 12px'
                            }}
                        />
                        <small className="text-muted">個体検索で使用される簡易な識別番号です</small>
                    </FormGroup>
                    <FormGroup>
                        <Label className="fw-bold">名前（ひらがな）<span className="text-danger">*</span></Label>
                        <Input
                            type="text"
                            name="name"
                            value={cowData.name}
                            onChange={handleInputChange}
                            placeholder="例: あゆみ"
                            invalid={!!errors.name}
                            style={{
                                backgroundColor: '#ffffff',
                                border: '1px solid #ced4da',
                                borderRadius: '4px',
                                padding: '8px 12px'
                            }}
                        />
                        {errors.name && <div className="text-danger small mt-1">{errors.name}</div>}
                        <small className="text-muted">メスの牛はひらがなで名付けてください</small>
                    </FormGroup>
                    <FormGroup>
                        <Label className="fw-bold">生年月日<span className="text-danger">*</span></Label>
                        <Input
                            type="date"
                            name="birthDate"
                            value={cowData.birthDate}
                            onChange={handleInputChange}
                            invalid={!!errors.birthDate}
                            style={{
                                backgroundColor: '#ffffff',
                                border: '1px solid #ced4da',
                                borderRadius: '4px',
                                padding: '8px 12px'
                            }}
                        />
                        {errors.birthDate && <div className="text-danger small mt-1">{errors.birthDate}</div>}
                    </FormGroup>
                </Form>
            </ModalBody>
            <ModalFooter className="modal-background" style={{ backgroundColor: '#f8f9fa', borderTop: '1px solid #dee2e6' }}>
                <Button color="primary" onClick={handleSave}>保存</Button>
                <Button color="secondary" onClick={toggle}>キャンセル</Button>
            </ModalFooter>
        </Modal>
    );
};

export default CowInputModal; 