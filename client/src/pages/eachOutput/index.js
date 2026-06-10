import React, { useState } from 'react';
import { 
  Container, Row, Col, Card, Button, Input, Spinner } from 'reactstrap';
import axios from 'axios';
import config from '../../config';
import './styles.css';

export default function EachOutput() {
    const [dateRange, setDateRange] = useState({ 
        year: new Date().getFullYear(), 
        month: new Date().getMonth() + 1,
        day: new Date().getDate() 
    });
    const [loading, setLoading] = useState(false);
    const [aiDaysThreshold, setAiDaysThreshold] = useState(60);
    const [dryingDays, setDryingDays] = useState(60);
    const [freshCheckDays, setFreshCheckDays] = useState(40);
    // Function to handle report generation and download
    const handleBatchPrint = async () => {
        try {
            setLoading(true);
            
            // Get the token from localStorage
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            
            // Prepare the date string in ISO format
            const dateStr = `${dateRange.year}-${dateRange.month < 10 ? '0' + dateRange.month : dateRange.month}-${dateRange.day < 10 ? '0' + dateRange.day : dateRange.day}`;
            
            const response = await axios.post(
                `${config.API_URL}/reports/cattle`,
                {
                    date: dateStr,
                    aiDaysThreshold,
                    freshCheckDays,
                    dryingDays
                },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    responseType: 'blob'
                }
            );

            // Create a download link for the file
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `cattle-report-${dateStr}.pdf`);
            document.body.appendChild(link);
            link.click();
            
            // Clean up
            window.URL.revokeObjectURL(url);
            document.body.removeChild(link);
            
        } catch (error) {
            console.error('Error generating reports:', error);
            // Handle error - show notification to user
        } finally {
            setLoading(false);
        }
    };

    const handleDeliveryDistribution = async () => {
        try {
            setLoading(true);
            
            // Get the token from localStorage
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            
            // Prepare the date string in ISO format
            const dateStr = `${dateRange.year}-${dateRange.month < 10 ? '0' + dateRange.month : dateRange.month}-${dateRange.day < 10 ? '0' + dateRange.day : dateRange.day}`;
            
            const response = await axios.post(
                `${config.API_URL}/reports/delivery-distribution`,
                {
                    date: dateStr
                },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    responseType: 'blob'
                }
            );

            // Create a download link for the file
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `delivery-distribution-${dateStr}.pdf`);
            document.body.appendChild(link);
            link.click();
            
            // Clean up
            window.URL.revokeObjectURL(url);
            document.body.removeChild(link);
            
        } catch (error) {
            console.error('Error generating delivery distribution:', error);
        } finally {
            setLoading(false);
        }
    };
    
    const handleCattleList = async () => {
        try {
            setLoading(true);
            
            // Get the token from localStorage
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            
            // Prepare the date string in ISO format
            const dateStr = `${dateRange.year}-${dateRange.month < 10 ? '0' + dateRange.month : dateRange.month}-${dateRange.day < 10 ? '0' + dateRange.day : dateRange.day}`;
            
            const response = await axios.post(
                `${config.API_URL}/reports/cattle-list`,
                {
                    date: dateStr
                },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    responseType: 'blob'
                }
            );

            // Create a download link for the file
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `cattle-list-${dateStr}.pdf`);
            document.body.appendChild(link);
            link.click();
            
            // Clean up
            window.URL.revokeObjectURL(url);
            document.body.removeChild(link);
            
        } catch (error) {
            console.error('Error generating cattle list:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleJMRGraph = async () => {
        try {
            setLoading(true);
            
            // Get the token from localStorage
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            
            // Prepare the date string in ISO format
            const dateStr = `${dateRange.year}-${dateRange.month < 10 ? '0' + dateRange.month : dateRange.month}-${dateRange.day < 10 ? '0' + dateRange.day : dateRange.day}`;
            
            const response = await axios.post(
                `${config.API_URL}/reports/jmr-graph`,
                {
                    date: dateStr
                },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    responseType: 'blob'
                }
            );

            // Create a download link for the file
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `jmr-graph-${dateStr}.pdf`);
            document.body.appendChild(link);
            link.click();
            
            // Clean up
            window.URL.revokeObjectURL(url);
            document.body.removeChild(link);
            
        } catch (error) {
            console.error('Error generating JMR graph:', error);
        } finally {
            setLoading(false);
        }
    };
            
    
    return (
        <div className="page-container">
            <Container>
                <Row className="justify-content-center" style={{ marginTop: '100px' }}>
                    <h1 className="text-center w-100">出力条件の入力画面</h1>
                    <Col md={12} lg={12} xl={12} style={{ marginTop: '50px' }}>
                        <Card className="mb-4 output-card">
                            <div className="d-flex flex-wrap" style={{ marginTop: '30px' }}>
                                <Col md={6}>
                                    <div className="card-body">
                                        <div className="d-flex justify-content-center mb-3">
                                            <Input 
                                                type="date" 
                                                className="date-input text-center" 
                                                value={dateRange.year + '-' + 
                                                    (dateRange.month < 10 ? '0' + dateRange.month : dateRange.month) + 
                                                    '-' + (dateRange.day < 10 ? '0' + dateRange.day : dateRange.day)} 
                                                onChange={(e) => {
                                                    const date = new Date(e.target.value);
                                                    setDateRange({
                                                        year: date.getFullYear(),
                                                        month: date.getMonth() + 1,
                                                        day: date.getDate()
                                                    });
                                                }}
                                                min={new Date().toISOString().split('T')[0]}
                                            />
                                        </div>
                                        
                                        <div className="cattle-list-section" style={{ marginTop: '50px' }}>
                                            <div className="list-item d-flex justify-content-between align-items-center mb-3">
                                                <span className="list-label">
                                                    <span className="text-danger">★</span>
                                                    <strong> 前1ヶ月 分娩予定牛</strong> 
                                                </span>
                                            </div>
                                            
                                            <div className="list-item d-flex justify-content-between align-items-center mb-3">
                                                <span className="list-label">
                                                    <span className="text-danger">★</span>
                                                    <strong> 後1ヶ月 分娩予定牛</strong> 
                                                </span>
                                            </div>
                                            
                                            <div className="list-item mb-3">
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <span className="list-label"><span className="text-danger">★</span><strong> 未受精牛リスト(フレッシュチェック)</strong> </span>
                                                    <div className="d-flex align-items-center gap-4">
                                                        <span className="mr-2">分娩後日数</span>
                                                        <Input type="select" className="days-select mr-2" onChange={(e) => setFreshCheckDays(e.target.value)}>
                                                            <option value="40">40</option>
                                                        </Input>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="list-item d-flex justify-content-between align-items-center mb-3">
                                                <span className="list-label"><span className="text-danger">★</span><strong> 空胎牛リスト(AI前歴有り)</strong> </span>
                                            </div>
                                            
                                            <div className="list-item mb-3">
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <span className="list-label"><span className="text-danger">★</span><strong> 妊娠リスト</strong> </span>
                                                    <div className="d-flex align-items-center gap-4">
                                                        <span className="mr-2">最終AI後日数</span>
                                                        <Input type="select" className="days-select mr-2" onChange={(e) => setAiDaysThreshold(e.target.value)}>
                                                            <option value="28">28</option>
                                                            <option value="30">30</option>
                                                            <option value="35">35</option>
                                                            <option value="40">40</option>
                                                            <option value="45">45</option>
                                                            <option value="50">50</option>
                                                            <option value="55">55</option>
                                                            <option value="60" selected>60</option>
                                                        </Input>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="list-item mb-3">
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <span className="list-label"><span className="text-danger">★</span><strong> 分娩前日数 (乾乳予定牛リスト)</strong> </span>
                                                    <div className="d-flex align-items-center">
                                                        <Input type="select" className="days-select mr-2" onChange={(e) => setDryingDays(e.target.value)}>
                                                            <option value="30">30</option>
                                                            <option value="35">35</option>
                                                            <option value="40">40</option>
                                                            <option value="45">45</option>
                                                            <option value="50">50</option>
                                                            <option value="55">55</option>
                                                            <option value="60" selected>60</option>
                                                        </Input>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="text-center mt-4">
                                                <Button 
                                                    color="danger" 
                                                    size="lg" 
                                                    className="primary-button"
                                                    onClick={handleBatchPrint}
                                                    disabled={loading}
                                                >
                                                    {loading ? (
                                                        <>
                                                            <Spinner size="sm" className="me-2" />
                                                            処理中...
                                                        </>
                                                    ) : '一括印刷'}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </Col>
                                <Col md={6}>
                                    <div className="card-body" style={{ marginTop: '80px' }}>
                                        <div className="mb-4 output-card-section">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <strong>産次構成分布グラフ</strong>
                                                <Button color="primary" className="action-button" onClick={() => {handleDeliveryDistribution()}}>グラフ</Button>
                                            </div>
                                        </div>
                                        <div className="output-card-section">
                                            <div className="mb-3">
                                                <strong>JMR計算</strong>
                                            </div>
                                            <div className="button-group d-flex justify-content-between mb-3">
                                                <Button 
                                                    color="secondary" 
                                                    className="secondary-button" 
                                                    onClick={handleCattleList}
                                                    disabled={loading}
                                                >
                                                    牛群一覧
                                                </Button>
                                                <Button color="primary" className="action-button" onClick={() => {handleJMRGraph()}}>グラフ</Button>
                                            </div>
                                        </div>
                                    </div>
                                </Col>
                            </div>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
}
