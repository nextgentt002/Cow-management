import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Form, FormGroup, Label, Input, Row, Col } from 'reactstrap';
import axios from 'axios';
import config from '../config';

const DeliveryModal = ({ isOpen, toggle, onSave, cow_id }) => {
    // Initialize delivery data state
    const [deliveryData, setDeliveryData] = useState({
        pregnancyHistory: '未経産',
        lastDeliveryDate: [],
        vpPeriod: 60,
        pregnancyStatus: '-',
        inseminationDates: Array(7).fill(''),  // Initialize with 7 empty strings
        nextDeliveryDate: '',  // Add this field to track the next delivery date
    });

    // Load delivery data when modal opens
    useEffect(() => {
        if (cow_id && isOpen) {
            fetchDeliveryData(cow_id);
        }
    }, [cow_id, isOpen]);

    // Fetch delivery data from backend
    const fetchDeliveryData = async (cow_id) => {
        try {
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            const response = await axios.get(`${config.API_URL}/cows/${cow_id}/delivery`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            // Format dates for form inputs and ensure 7 fields
            const formattedDates = response.data.inseminationDates?.map(date => 
                date ? new Date(date).toISOString().split('T')[0] : ''
            ) || [];
            
            // Pad the array with empty strings if less than 7 entries
            while (formattedDates.length < 7) {
                formattedDates.push('');
            }

            // Format the lastDeliveryDate array
            const lastDeliveryDates = Array.isArray(response.data.lastDeliveryDate) ? 
                response.data.lastDeliveryDate.map(date => 
                    date ? new Date(date).toISOString().split('T')[0] : ''
                ) : [];

            const formattedData = {
                ...response.data,
                lastDeliveryDate: lastDeliveryDates,
                inseminationDates: formattedDates
            };
            setDeliveryData(formattedData);
        } catch (error) {
            // If no delivery data exists, use default values
            if (error.response?.status === 404) {
                setDeliveryData({
                    pregnancyHistory: '未経産',
                    lastDeliveryDate: [],
                    vpPeriod: 60,
                    pregnancyStatus: '-',
                    inseminationDates: Array(7).fill(''),  // Initialize with 7 empty strings
                    nextDeliveryDate: '',  // Add this field to track the next delivery date
                });
            }
        }
    };

    // Handle input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setDeliveryData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Handle insemination date changes
    const handleInseminationDateChange = (index, value) => {
        const newDates = [...deliveryData.inseminationDates];
        newDates[index] = value;
        setDeliveryData(prev => ({
            ...prev,
            inseminationDates: newDates
        }));
    };

    // Handle save
    const handleSave = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            // Filter out empty insemination dates
            const dataToSend = {
                ...deliveryData,
                inseminationDates: deliveryData.inseminationDates.filter(date => date),
                // Add the next delivery date to the lastDeliveryDate array if it exists
                lastDeliveryDate: deliveryData.nextDeliveryDate ? 
                    [...(Array.isArray(deliveryData.lastDeliveryDate) ? 
                        deliveryData.lastDeliveryDate : []), 
                        deliveryData.nextDeliveryDate] : 
                    deliveryData.lastDeliveryDate
            };

            await axios.put(
                `${config.API_URL}/cows/${cow_id}/delivery`,
                dataToSend,
                {
                    headers: { 'Authorization': `Bearer ${token}` }
                }
            );

            onSave(dataToSend);
            toggle();
        } catch (error) {
            console.error('Error saving delivery data:', error);
        }
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="lg"  style={{ marginTop: '100px' }}>
            <ModalHeader toggle={toggle} className="bg-light">分娩・授精記録</ModalHeader>
            <ModalBody className="bg-light">
                <Form>
                    <Row>
                        <Col md={6}>
                            {/* Left Column */}
                            <FormGroup className="bg-white p-3 rounded">
                                <Label>分娩歴</Label>
                                <Input
                                    type="select"
                                    name="pregnancyHistory"
                                    value={deliveryData.pregnancyHistory}
                                    onChange={handleInputChange}
                                    className="bg-white"
                                >
                                    <option value="未経産">未経産</option>
                                    <option value="経産">経産</option>
                                </Input>
                            </FormGroup>

                            <FormGroup className="bg-white p-3 rounded">
                                <Label>最終分娩日</Label>
                                <Input
                                    type="date"
                                    name="lastDeliveryDate"
                                    value={deliveryData.lastDeliveryDate.length > 0 ? 
                                        deliveryData.lastDeliveryDate[deliveryData.lastDeliveryDate.length - 1] : ''}
                                    className="bg-white"
                                    disabled={true}
                                />
                            </FormGroup>

                            <FormGroup className="bg-white p-3 rounded">
                                <Label>生理的空胎期間（VP）</Label>
                                <Input
                                    type="number"
                                    name="vpPeriod"
                                    value={deliveryData.vpPeriod}
                                    onChange={handleInputChange}
                                    className="bg-white"
                                    disabled={deliveryData.pregnancyHistory === '未経産'}
                                />
                            </FormGroup>

                            <FormGroup className="bg-white p-3 rounded">
                                <Label>妊娠診断</Label>
                                <div>
                                    <Input
                                        type="select"
                                        name="pregnancyStatus"
                                        value={deliveryData.pregnancyStatus}
                                        onChange={handleInputChange}
                                        className="bg-white"
                                    >
                                        <option value="-">- (空胎)</option>
                                        <option value="?">? (妊鑑待ち)</option>
                                        <option value="+">+ (受胎)</option>
                                    </Input>
                                </div>
                            </FormGroup>
                        </Col>

                        <Col md={6}>
                            {/* Right Column - AI Records */}
                            <FormGroup className="bg-white p-3 rounded">
                                <Label className="mb-3">授精（AI）記録</Label>
                                {deliveryData.inseminationDates.map((date, index) => (
                                    <div key={index} className="mb-2">
                                        <Row>
                                            <Col xs={4}>
                                                <Label className="pt-2">{index === 0 ? '初回授精日' : `${index + 1}回目`}</Label>
                                            </Col>
                                            <Col xs={8}>
                                                <Input
                                                    type="date"
                                                    value={date}
                                                    onChange={(e) => handleInseminationDateChange(index, e.target.value)}
                                                    className="bg-white"
                                                />
                                            </Col>
                                        </Row>
                                    </div>
                                ))}
                            </FormGroup>
                            <FormGroup className="bg-white p-3 rounded">
                                <Label>分娩日</Label>
                                <Input
                                    type="date"
                                    name="nextDeliveryDate"
                                    value={deliveryData.nextDeliveryDate || ''}
                                    onChange={handleInputChange}
                                    className="bg-white"
                                />
                            </FormGroup>
                        </Col>
                    </Row>
                </Form>
            </ModalBody>
            <ModalFooter className="bg-light">
                <Button color="primary" onClick={handleSave}>保存</Button>
                <Button color="secondary" onClick={toggle}>キャンセル</Button>
            </ModalFooter>
        </Modal>
    );
};

export default DeliveryModal; 