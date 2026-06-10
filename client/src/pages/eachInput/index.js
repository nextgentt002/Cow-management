import React, { useCallback, useEffect, useState } from 'react';
import { Card, CardBody, Container, Row, Col, Input, Button, InputGroup, Modal, ModalHeader, ModalBody, ModalFooter } from 'reactstrap';
import CowInputModal from '../../components/CowInputModal';
import axios from 'axios';
import config from '../../config';
import DeliveryModal from '../../components/DeliveryModal';


function EachInput() {
    const [totalCows, setTotalCows] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [cows, setCows] = useState([]);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedCow, setSelectedCow] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [cowToDelete, setCowToDelete] = useState(null);
    const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });
    const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
    const [selectedDeliveryCow, setSelectedDeliveryCow] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    const fetchCows = useCallback(async () => {
        try {
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            const response = await axios.get(`${config.API_URL}/cows`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setCows(response.data);
            setTotalCows(response.data.length);
        } catch (error) {
            console.error('Error fetching cows:', error);
            // You might want to add error handling here
        }
    }, []);

    useEffect(() => {
        fetchCows();
    }, [fetchCows]);

    const filteredCows = cows.filter(cow => {
        if (!searchTerm) return true;
        
        const searchLower = searchTerm.toLowerCase().trim();
        
        return (
            // Name search
            (cow.name && cow.name.toLowerCase().includes(searchLower)) ||
            // Short ID search
            (cow.shortId && cow.shortId.toLowerCase().includes(searchLower)) ||
            // Full ID search
            (cow.fullId && cow.fullId.toLowerCase().includes(searchLower)) ||
            // Birth date search (matches YYYY-MM-DD or YYYY/MM/DD format)
            (cow.birthDate && new Date(cow.birthDate).toLocaleDateString('ja-JP').includes(searchTerm))
        );
    });

    const indexOfLastCow = currentPage * itemsPerPage;
    const indexOfFirstCow = indexOfLastCow - itemsPerPage;
    const currentCows = filteredCows.slice(indexOfFirstCow, indexOfLastCow);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    const toggleModal = () => setIsModalOpen(!isModalOpen);
    const toggleEditModal = () => {
        setIsEditModalOpen(!isEditModalOpen);
        if (isEditModalOpen) {
            setSelectedCow(null);
        }
    };

    const handleCowSaved = (newCow) => {
        fetchCows();
    };

    const handleEditClick = async (cow) => {
        try {
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            const response = await axios.get(`${config.API_URL}/cows/${cow._id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            // Format the data for the modal
            const cowData = {
                ...response.data,
                birthDate: new Date(response.data.birthDate).toISOString().split('T')[0]
            };
            
            setSelectedCow(cowData);
            setIsEditModalOpen(true);
        } catch (error) {
            console.error('Error fetching cow details:', error);
            showNotification('牛のデータの取得中にエラーが発生しました', 'error');
        }
    };

    const handleCowEdited = async (updatedCow) => {
        try {
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            await axios.put(`${config.API_URL}/cows/${selectedCow._id}`, updatedCow, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            fetchCows();
            toggleEditModal();
            showNotification('牛の情報を更新しました');
        } catch (error) {
            console.error('Error updating cow:', error);
            showNotification('牛の更新中にエラーが発生しました', 'error');
        }
    };

    const handleSetDelivery = async (cow) => {
        console.log('handleSetDelivery called', cow);
        try {
            setSelectedDeliveryCow(cow);
            setIsDeliveryModalOpen(true);
        } catch (error) {
            console.error('Error fetching cow details:', error);
            showNotification('牛のデータの取得中にエラーが発生しました', 'error');
        }
    };

    const handleDeleteClick = (cow) => {
        setCowToDelete(cow);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('authUser'))?.token;
            await axios.delete(`${config.API_URL}/cows/${cowToDelete._id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            // Calculate if we need to move to the previous page
            const remainingItems = filteredCows.length - 1;
            const totalPages = Math.ceil(remainingItems / itemsPerPage);
            if (currentPage > totalPages) {
                setCurrentPage(Math.max(1, totalPages));
            }
            
            fetchCows();
            setIsDeleteModalOpen(false);
            setCowToDelete(null);
            
            showNotification('牛を削除しました');
        } catch (error) {
            console.error('Error deleting cow:', error);
            showNotification('牛の削除中にエラーが発生しました', 'error');
        }
    };

    const calculateAge = (birthDate) => {
        const today = new Date();
        const birth = new Date(birthDate);
        let years = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        const dayDiff = today.getDate() - birth.getDate();
        
        // Adjust years if needed
        if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
            years--;
        }
        
        // Calculate months as decimal
        let monthDecimal = monthDiff / 12;
        if (monthDiff < 0) {
            monthDecimal = (12 + monthDiff) / 12;
        }
        
        // Add day precision if needed
        if (dayDiff < 0) {
            monthDecimal -= (1/12); // Subtract one month
            // Add remaining days
            const daysInMonth = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
            monthDecimal += ((daysInMonth + dayDiff) / daysInMonth) / 12;
        } else {
            monthDecimal += (dayDiff / new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()) / 12;
        }
        
        return Number((years + monthDecimal).toFixed(1));
    };

    const showNotification = (message, type = 'success') => {
        setNotification({ show: true, message, type });
        setTimeout(() => {
            setNotification({ show: false, message: '', type: 'success' });
        }, 3000); // Hide after 3 seconds
    };

    return (
        <React.Fragment>
            {notification.show && (
                <div 
                    style={{
                        position: 'fixed',
                        top: '20px',
                        right: '20px',
                        padding: '15px 25px',
                        borderRadius: '4px',
                        backgroundColor: notification.type === 'success' ? '#4caf50' : '#f44336',
                        color: 'white',
                        zIndex: 9999,
                        boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                    }}
                >
                    <i className="fas fa-check-circle me-2"></i>
                    {notification.message}
                </div>
            )}
            <div className="account-pages my-5 pt-sm-5">
                <Container>
                    <Row className="justify-content-center">
                        <h1 className="text-center w-100">個体基本情報の入力画面</h1>
                        <Col md={12} lg={12} xl={12}>
                            <Card className="shadow" style={{ height: '74vh' }}>
                                <CardBody className="p-4 d-flex flex-column" style={{ height: '100%' }}>
                                    <div className="p-3">
                                        <Row className="align-items-center justify-content-between">
                                            <Col xs={4} className="d-flex align-items-center gap-4">
                                                <div className="position-relative w-100">
                                                    <InputGroup>
                                                        <Input
                                                            type="text"
                                                            placeholder="牛の名前または番号で検索"
                                                            className="rounded-start w-20"
                                                            value={searchTerm}
                                                            onChange={(e) => {
                                                                setSearchTerm(e.target.value);
                                                            }}
                                                        />
                                                        <Button color="primary" onClick={() => {
                                                            setDropdownOpen(true);
                                                        }}>
                                                            検索
                                                        </Button>
                                                    </InputGroup>
                                                    {dropdownOpen && (
                                                        <div className="position-absolute w-100 mt-1 shadow bg-white border rounded" style={{ maxHeight: '200px', overflowY: 'auto', zIndex: 1000 }}>
                                                            {filteredCows.length > 0 ? (
                                                                filteredCows.map((cow) => (
                                                                    <div
                                                                        key={cow.id}
                                                                        className="p-2 cursor-pointer hover-bg-light"
                                                                        style={{ cursor: 'pointer' }}
                                                                        onClick={() => {
                                                                            setSearchTerm(cow.name);
                                                                            setDropdownOpen(false);
                                                                        }}
                                                                    >
                                                                        {cow.shortId} - {cow.name}
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <div className="p-2 text-muted">検索結果がありません</div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </Col>
                                           
                                            <Col xs={8} className="text-end gap-4 align-items-center d-flex justify-content-end">
                                                <Button color="success" className="me-4" onClick={toggleModal}>
                                                    牛の削除
                                                </Button>
                                                <div className="d-flex align-items-center gap-2">
                                                    <span>総頭数: </span>
                                                    <Input 
                                                        type="number" 
                                                        value={totalCows}
                                                        style={{ width: '80px', display: 'inline-block' }}
                                                        readOnly
                                                    />
                                                </div>
                                            </Col>
                                        </Row>
                                    </div>
                                    <div className="table-responsive flex-grow-1">
                                        <table className="table table-bordered">
                                            <thead className="table-primary table-striped">
                                                <tr>
                                                    <th className="text-center">個体番号</th>
                                                    <th className="text-center">耳標番号(必須)</th>
                                                    <th className="text-center">名 号</th>
                                                    <th className="text-center">生年月日</th>
                                                    <th className="text-center">年齢</th>
                                                    <th className="text-center">産次数</th>
                                                    <th className="text-center">変更・削除</th>
                                                </tr>
                                            </thead>
                                            <tbody className="table-secondary align-middle table-striped">
                                                {currentCows.map((cow) => (
                                                    <tr 
                                                        key={cow._id} 
                                                        onClick={() => handleSetDelivery(cow._id)} 
                                                        style={{ 
                                                            cursor: 'pointer',
                                                            transition: 'background-color 0.2s'
                                                        }}
                                                    > 
                                                        <td className="text-center">{cow.shortId}</td>
                                                        <td className="text-center">{cow.fullId}</td>
                                                        <td className="text-center">{cow.name}</td>
                                                        <td className="text-center">{new Date(cow.birthDate).toLocaleDateString('ja-JP')}</td>
                                                        <td className="text-center">{calculateAge(cow.birthDate)}</td>
                                                        <td className="text-center">{cow.deliveryCount || 0}</td>
                                                        <td className="text-center">
                                                            <Button 
                                                                color="primary" 
                                                                size="sm" 
                                                                className="me-2"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEditClick(cow);
                                                                }}
                                                            >
                                                                編集
                                                            </Button>
                                                            <Button 
                                                                color="danger" 
                                                                size="sm" 
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteClick(cow);
                                                                }}
                                                            >
                                                                削除
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="d-flex justify-content-center mt-auto pb-2">
                                        <nav>
                                            <ul className="pagination mb-0">
                                                {/* First and Previous buttons */}
                                                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                                    <button
                                                        className="page-link"
                                                        onClick={() => paginate(1)}
                                                        disabled={currentPage === 1}
                                                    >
                                                        ≪
                                                    </button>
                                                </li>
                                                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                                    <button
                                                        className="page-link"
                                                        onClick={() => paginate(currentPage - 1)}
                                                        disabled={currentPage === 1}
                                                    >
                                                        前へ
                                                    </button>
                                                </li>

                                                {/* Page Numbers */}
                                                {(() => {
                                                    const totalPages = Math.ceil(filteredCows.length / itemsPerPage);
                                                    let startPage = Math.max(1, currentPage - 4);
                                                    let endPage = Math.min(startPage + 9, totalPages);
                                                    
                                                    if (endPage - startPage < 9) {
                                                        startPage = Math.max(1, endPage - 9);
                                                    }
                                                    
                                                    return Array.from({ length: endPage - startPage + 1 }, (_, i) => {
                                                        const pageNum = startPage + i;
                                                        return (
                                                            <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                                                                <button
                                                                    className="page-link"
                                                                    onClick={() => paginate(pageNum)}
                                                                >
                                                                    {pageNum}
                                                                </button>
                                                            </li>
                                                        );
                                                    });
                                                })()}

                                                {/* Next and Last buttons */}
                                                <li className={`page-item ${currentPage === Math.ceil(filteredCows.length / itemsPerPage) ? 'disabled' : ''}`}>
                                                    <button
                                                        className="page-link"
                                                        onClick={() => paginate(currentPage + 1)}
                                                        disabled={currentPage === Math.ceil(filteredCows.length / itemsPerPage)}
                                                    >
                                                        次へ
                                                    </button>
                                                </li>
                                                <li className={`page-item ${currentPage === Math.ceil(filteredCows.length / itemsPerPage) ? 'disabled' : ''}`}>
                                                    <button
                                                        className="page-link"
                                                        onClick={() => paginate(Math.ceil(filteredCows.length / itemsPerPage))}
                                                        disabled={currentPage === Math.ceil(filteredCows.length / itemsPerPage)}
                                                    >
                                                        ≫
                                                    </button>
                                                </li>
                                            </ul>
                                        </nav>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                    </Row>
                </Container>
            </div>
            <CowInputModal 
                isOpen={isModalOpen} 
                toggle={toggleModal} 
                scrollable={false}
                modalProps={{
                    scrollable: false,
                    centered: true,
                    style: { marginRight: '0px' }
                }}
                onSave={handleCowSaved}
            />
            <CowInputModal 
                isOpen={isEditModalOpen} 
                toggle={toggleEditModal} 
                scrollable={false}
                modalProps={{
                    scrollable: false,
                    centered: true,
                    style: { marginRight: '0px' }
                }}
                onSave={handleCowEdited}
                initialData={selectedCow}
                isEditing={true}
            />
            <Modal isOpen={isDeleteModalOpen} toggle={() => setIsDeleteModalOpen(false)} centered>
                <ModalHeader toggle={() => setIsDeleteModalOpen(false)}>確認</ModalHeader>
                <ModalBody>
                    本当にこの牛を削除しますか？
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={() => setIsDeleteModalOpen(false)}>
                        キャンセル
                    </Button>
                    <Button color="danger" onClick={handleDeleteConfirm}>
                        削除
                    </Button>
                </ModalFooter>
            </Modal>
            <DeliveryModal 
                isOpen={isDeliveryModalOpen}
                toggle={() => setIsDeliveryModalOpen(!isDeliveryModalOpen)}
                cow_id={selectedDeliveryCow}
                onSave={(data) => {
                    fetchCows();
                    showNotification('分娩情報を保存しました');
                    setIsDeliveryModalOpen(false);
                }}
            />
        </React.Fragment>
    );
}

export default EachInput;