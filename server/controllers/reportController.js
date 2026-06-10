const Cow = require('../models/cowModel');
const Delivery = require('../models/deliveryModel');
const User = require('../models/userModel');  
const PDFDocument = require('pdfkit');

// Generate cattle reports based on date and criteria
const generateCattleReports = async (req, res) => {
    try {
        const { date, aiDaysThreshold, freshCheckDays, dryingDays } = req.body;
        const reportDate = new Date(date);
        
        // Get all cows for the user
        const cows = await Cow.find({ user: req.user._id });
        // Get delivery data
        const deliveryData = await Delivery.find({ 
            cowId: { $in: cows.map(cow => cow._id) },
            user: req.user._id 
        });
        const user = await User.findById(req.user._id);

        // Create a map of cow IDs to delivery data
        const deliveryMap = deliveryData.reduce((map, delivery) => {
            map[delivery.cowId.toString()] = delivery;
            return map;
        }, {});

        // Create a new PDF document with font configuration for Japanese
        const doc = new PDFDocument({
            autoFirstPage: true,
            size: 'A4',
            margin: 50,
            info: {
                Title: `Cattle Report - ${date}`,
                Author: user.name,
            }
        });

        // Register both regular and bold fonts
        doc.registerFont('JapaneseRegular', 'fonts/NotoSansJP-Regular.ttf');
        doc.registerFont('JapaneseBold', 'fonts/NotoSansJP-Bold.ttf');
        doc.font('JapaneseRegular');
        
        // Set response headers for PDF download
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=cattle-report-${date}.pdf`);
        
        // Pipe the PDF to the response
        doc.pipe(res);
        
        // Add title, farmer's name and date
        doc.fontSize(20)
           .font('JapaneseBold')
           .text('当日、検診対象牛一覧', { align: 'center' });
        doc.fontSize(12)
           .font('JapaneseBold')
           .text(`農家名: ${user.name}`, { continued: true, underline: true })
           .text(`検診日: ${reportDate.toLocaleDateString('ja-JP')}`, { align: 'right', underline: true });
        doc.font('JapaneseRegular');
        doc.moveDown(2);
        
        // Pregnancy Check Report Section
        doc.fontSize(14).text('★妊娠鑑定牛リスト★');
        doc.moveDown();
        doc.fontSize(12).text(`AI後${aiDaysThreshold}日以降`, { align: 'center', underline: true });
        doc.moveDown();

        const pregnancyCheckCows = cows.filter(cow => {
            const delivery = deliveryMap[cow._id.toString()];
            if (!delivery || !delivery.inseminationDates || delivery.inseminationDates.length === 0) {
                return false;
            }

            const lastAIDate = new Date(delivery.inseminationDates[delivery.inseminationDates.length - 1]);
            const daysAfterAI = Math.floor((reportDate - lastAIDate) / (1000 * 60 * 60 * 24));
            return daysAfterAI >= aiDaysThreshold && !delivery.isPregnant;
        });

        if (pregnancyCheckCows.length > 0) {
            // Create table header
            doc.fontSize(12);
            const headerY = doc.y;
            const tableLeft = 50;
            const tableRight = 550;
            const columnPositions = [50, 100, 200, 250, 350, 450];
            
            // Add header background
            doc.save()
               .fillColor('#e8f4f8') 
               .rect(tableLeft, headerY - 5, tableRight - tableLeft, 25)
               .fill()
               .restore();
            
            // Draw table header text
            doc.fillColor('black')  // Ensure text color is black
               .text('番号', 50, headerY, { width: 50, align: 'center' })
               .text('個体番号', 100, headerY, { width: 100, align: 'center' })
               .text('産次', 200, headerY, { width: 50, align: 'center' })
               .text('最終AI日', 250, headerY, { width: 100, align: 'center' })
               .text('AI後日数', 350, headerY, { width: 100, align: 'center' })
               .text('メモ', 450, headerY, { width: 100, align: 'center' });

            // Draw borders after background to ensure they're visible
            doc.strokeColor('black')  // Ensure border color is black
               // Draw top border
               .moveTo(tableLeft, headerY - 5)
               .lineTo(tableRight, headerY - 5)
               .stroke()
               
               // Draw header bottom border
               .moveTo(tableLeft, headerY + 20)
               .lineTo(tableRight, headerY + 20)
               .stroke();
               
            // Draw vertical lines for header
            [...columnPositions, tableRight].forEach(x => {
                doc.moveTo(x, headerY - 5)
                   .lineTo(x, headerY + 20)
                   .stroke();
            });
            
            let currentY = doc.y;

            // Add each cow to the table
            pregnancyCheckCows.forEach((cow, index) => {
                const delivery = deliveryMap[cow._id.toString()];
                const lastAIDate = new Date(delivery.inseminationDates[delivery.inseminationDates.length - 1]);
                const daysAfterAI = Math.floor((reportDate - lastAIDate) / (1000 * 60 * 60 * 24));

                const rowY = currentY;
                const rowHeight = 25; // Fixed height for each row
                const textY = rowY + (rowHeight - doc.currentLineHeight()) / 2;

                // Draw row content with centered alignment
                doc.text(String(index + 1), 50, textY, { width: 50, align: 'center' });
                doc.text(cow.shortId || cow.fullId, 100, textY, { width: 100, align: 'center' });
                doc.text(delivery.deliveryCount || '1', 200, textY, { width: 50, align: 'center' });
                doc.text(lastAIDate.toLocaleDateString('ja-JP'), 250, textY, { width: 100, align: 'center' });
                doc.text(daysAfterAI.toString(), 350, textY, { width: 100, align: 'center' });

                // Draw horizontal line below the row
                doc.moveTo(tableLeft, rowY + rowHeight)
                   .lineTo(tableRight, rowY + rowHeight)
                   .stroke();

                // Draw vertical lines for this row (including right border)
                [...columnPositions, tableRight].forEach(x => {
                    doc.moveTo(x, rowY)
                       .lineTo(x, rowY + rowHeight)
                       .stroke();
                });

                currentY = rowY + rowHeight;
                doc.x = doc.page.margins.left; // Reset horizontal position to left margin

                if (currentY + rowHeight > doc.page.height - doc.page.margins.bottom) {
                    // Add a new page
                    doc.addPage();
                    
                    // Reset currentY to top of new page
                    currentY = doc.page.margins.top;
                    
                    // Redraw the table header on new page
                    const headerY = currentY;
                    
                    // Add header background
                    doc.save()
                       .fillColor('#e8f4f8')
                       .rect(tableLeft, headerY - 5, tableRight - tableLeft, 25)
                       .fill()
                       .restore();
                    
                    // Redraw header text
                    doc.fillColor('black')
                       .text('番号', 50, headerY, { width: 50, align: 'center' })
                       .text('個体番号', 100, headerY, { width: 100, align: 'center' })
                       .text('産次', 200, headerY, { width: 50, align: 'center' })
                       .text('最終AI日', 250, headerY, { width: 100, align: 'center' })
                       .text('AI後日数', 350, headerY, { width: 100, align: 'center' })
                       .text('メモ', 450, headerY, { width: 100, align: 'center' });
                    
                    // Redraw header borders
                    doc.strokeColor('black')
                       .moveTo(tableLeft, headerY - 5)
                       .lineTo(tableRight, headerY - 5)
                       .stroke()
                       
                       .moveTo(tableLeft, headerY + 20)
                       .lineTo(tableRight, headerY + 20)
                       .stroke();
                       
                    [...columnPositions, tableRight].forEach(x => {
                        doc.moveTo(x, headerY - 5)
                           .lineTo(x, headerY + 20)
                           .stroke();
                    });
                    
                    currentY = doc.y;
                }
            });
            
            doc.moveDown();
        } else {
            doc.text('該当データなし', { align: 'center' });
        }

        doc.moveDown();

        doc.fontSize(14).text('★未受精牛リスト★');
        doc.moveDown();
        doc.fontSize(12).text('分娩後40日以降', { align: 'center', underline: true });
        doc.moveDown();

        const nonInseminatedCows = cows.filter(cow => {
            const delivery = deliveryMap[cow._id.toString()];
            if (!delivery || !delivery.lastDeliveryDate) {
                return false;
            }

            const lastDeliveryDate = new Date(delivery.lastDeliveryDate);
            const daysAfterDelivery = Math.floor((reportDate - lastDeliveryDate) / (1000 * 60 * 60 * 24));
            return daysAfterDelivery >= 40 && (!delivery.inseminationDates || delivery.inseminationDates.length === 0);
        });

        if (nonInseminatedCows.length > 0) {
            // Create table header
            doc.fontSize(12);
            const headerY = doc.y;
            const tableLeft = 50;
            const tableRight = 550;
            const columnPositions = [50, 100, 200, 300, 400];
            
            // Add header background
            doc.save()
               .fillColor('#e8f4f8')
               .rect(tableLeft, headerY - 5, tableRight - tableLeft, 25)
               .fill()
               .restore();
            
            // Draw table header text
            doc.fillColor('black')
               .text('番号', 50, headerY, { width: 50, align: 'center' })
               .text('個体番号', 100, headerY, { width: 100, align: 'center' })
               .text('分娩後(日)', 200, headerY, { width: 100, align: 'center' })
               .text('最終分娩日', 300, headerY, { width: 100, align: 'center' })
               .text('メモ', 400, headerY, { width: 150, align: 'center' });

            // Draw borders
            doc.strokeColor('black')
               .moveTo(tableLeft, headerY - 5)
               .lineTo(tableRight, headerY - 5)
               .stroke()
               .moveTo(tableLeft, headerY + 20)
               .lineTo(tableRight, headerY + 20)
               .stroke();
            
            // Draw vertical lines for header
            [...columnPositions, tableRight].forEach(x => {
                doc.moveTo(x, headerY - 5)
                   .lineTo(x, headerY + 20)
                   .stroke();
            });
            
            let currentY = doc.y;

            // Add each cow to the table
            nonInseminatedCows.forEach((cow, index) => {
                const delivery = deliveryMap[cow._id.toString()];
                const lastDeliveryDate = new Date(delivery.lastDeliveryDate);
                const daysAfterDelivery = Math.floor((reportDate - lastDeliveryDate) / (1000 * 60 * 60 * 24));

                const rowY = currentY;
                const rowHeight = 25;
                const textY = rowY + (rowHeight - doc.currentLineHeight()) / 2;

                // Draw row content with centered alignment
                doc.text(String(index + 1), 50, textY, { width: 50, align: 'center' });
                doc.text(cow.shortId || cow.fullId, 100, textY, { width: 100, align: 'center' });
                doc.text(daysAfterDelivery.toString(), 200, textY, { width: 100, align: 'center' });
                doc.text(lastDeliveryDate.toLocaleDateString('ja-JP'), 300, textY, { width: 100, align: 'center' });
                doc.text('', 400, textY, { width: 150, align: 'center' }); // Add empty memo column

                // Draw horizontal line below the row
                doc.moveTo(tableLeft, rowY + rowHeight)
                   .lineTo(tableRight, rowY + rowHeight)
                   .stroke();

                // Draw vertical lines for this row
                [...columnPositions, tableRight].forEach(x => {
                    doc.moveTo(x, rowY)
                       .lineTo(x, rowY + rowHeight)
                       .stroke();
                });

                currentY = rowY + rowHeight;
                doc.x = doc.page.margins.left; // Reset horizontal position to left margin

                if (currentY + rowHeight > doc.page.height - doc.page.margins.bottom) {
                    // Add a new page
                    doc.addPage();
                    
                    // Reset currentY to top of new page
                    currentY = doc.page.margins.top;
                    
                    // Redraw the table header on new page
                    const headerY = currentY;
                    
                    // Add header background
                    doc.save()
                       .fillColor('#e8f4f8')
                       .rect(tableLeft, headerY - 5, tableRight - tableLeft, 25)
                       .fill()
                       .restore();
                    
                    // Redraw header text
                    doc.fillColor('black')
                       .text('番号', 50, headerY, { width: 50, align: 'center' })
                       .text('個体番号', 100, headerY, { width: 100, align: 'center' })
                       .text('分娩後(日)', 200, headerY, { width: 100, align: 'center' })
                       .text('最終分娩日', 300, headerY, { width: 100, align: 'center' })
                       .text('メモ', 400, headerY, { width: 150, align: 'center' });
                    
                    // Redraw header borders
                    doc.strokeColor('black')
                       .moveTo(tableLeft, headerY - 5)
                       .lineTo(tableRight, headerY - 5)
                       .stroke()
                       
                       .moveTo(tableLeft, headerY + 20)
                       .lineTo(tableRight, headerY + 20)
                       .stroke();
                       
                    [...columnPositions, tableRight].forEach(x => {
                        doc.moveTo(x, headerY - 5)
                           .lineTo(x, headerY + 20)
                           .stroke();
                    });
                    
                    currentY = doc.y;
                }
            });
            
            doc.moveDown();
        } else {
            doc.text('該当データなし', { align: 'center' });
        }

        doc.moveDown(2);

        doc.fontSize(14).text('★空胎牛リスト(AI有り)★');
        doc.moveDown();

        const openCowsWithAI = cows.filter(cow => {
            const delivery = deliveryMap[cow._id.toString()];
            if (!delivery || !delivery.inseminationDates || delivery.lastDeliveryDate.length !== 0) {
                return false;
            }
            return delivery;
        })

        if (openCowsWithAI.length > 0) {
            // Create table header
            doc.fontSize(12);
            const headerY = doc.y;
            const tableLeft = 50;
            const tableRight = 550;
            const columnPositions = [50, 100, 200, 300, 400, 500];
            
            // Add header background
            doc.save()
               .fillColor('#e8f4f8')
               .rect(tableLeft, headerY - 5, tableRight - tableLeft, 25)
               .fill()
               .restore();
            
            // Draw table header text
            doc.fillColor('black')
               .text('番号', 50, headerY, { width: 50, align: 'center' })
               .text('個体番号', 100, headerY, { width: 100, align: 'center' })
               .text('AI回数', 200, headerY, { width: 100, align: 'center' })
               .text('分娩後(日)', 300, headerY, { width: 100, align: 'center' })
               .text('最終分娩日', 400, headerY, { width: 100, align: 'center' })
               .text('メモ', 500, headerY, { width: 50, align: 'center' });

            // Draw borders and vertical lines
            doc.strokeColor('black')
               .moveTo(tableLeft, headerY - 5)
               .lineTo(tableRight, headerY - 5)
               .stroke()
               .moveTo(tableLeft, headerY + 20)
               .lineTo(tableRight, headerY + 20)
               .stroke();
            
            [...columnPositions, tableRight].forEach(x => {
                doc.moveTo(x, headerY - 5)
                   .lineTo(x, headerY + 20)
                   .stroke();
            });
            
            let currentY = doc.y;

            // Add each cow to the table
            openCowsWithAI.forEach((cow, index) => {
                const delivery = deliveryMap[cow._id.toString()];
                const lastDeliveryDate = delivery.lastDeliveryDate ? new Date(delivery.lastDeliveryDate) : null;
                const daysAfterDelivery = lastDeliveryDate ? 
                    Math.floor((reportDate - lastDeliveryDate) / (1000 * 60 * 60 * 24)) : '';
                const aiCount = delivery.inseminationDates ? delivery.inseminationDates.length : 0;

                const rowY = currentY;
                const rowHeight = 25;
                const textY = rowY + (rowHeight - doc.currentLineHeight()) / 2;

                // Draw row content
                doc.text(String(index + 1), 50, textY, { width: 50, align: 'center' });
                doc.text(cow.shortId || cow.fullId, 100, textY, { width: 100, align: 'center' });
                doc.text(aiCount.toString(), 200, textY, { width: 100, align: 'center' });
                doc.text(daysAfterDelivery.toString(), 300, textY, { width: 100, align: 'center' });
                doc.text(lastDeliveryDate ? lastDeliveryDate.toLocaleDateString('ja-JP') : '', 400, textY, { width: 100, align: 'center' });
                doc.text('', 500, textY, { width: 50, align: 'center' }); // Memo column

                // Draw row borders
                doc.moveTo(tableLeft, rowY + rowHeight)
                   .lineTo(tableRight, rowY + rowHeight)
                   .stroke();

                [...columnPositions, tableRight].forEach(x => {
                    doc.moveTo(x, rowY)
                       .lineTo(x, rowY + rowHeight)
                       .stroke();
                });

                currentY = rowY + rowHeight;
                doc.x = doc.page.margins.left;

                if (currentY + rowHeight > doc.page.height - doc.page.margins.bottom) {
                    // Add a new page
                    doc.addPage();
                    
                    // Reset currentY to top of new page
                    currentY = doc.page.margins.top;
                    
                    // Redraw the table header on new page
                    const headerY = currentY;
                    
                    // Add header background
                    doc.save()
                       .fillColor('#e8f4f8')
                       .rect(tableLeft, headerY - 5, tableRight - tableLeft, 25)
                       .fill()
                       .restore();
                    
                    // Redraw header text
                    doc.fillColor('black')
                       .text('番号', 50, headerY, { width: 50, align: 'center' })
                       .text('個体番号', 100, headerY, { width: 100, align: 'center' })
                       .text('AI回数', 200, headerY, { width: 100, align: 'center' })
                       .text('分娩後(日)', 300, headerY, { width: 100, align: 'center' })
                       .text('最終分娩日', 400, headerY, { width: 100, align: 'center' })
                       .text('メモ', 500, headerY, { width: 50, align: 'center' });
                    
                    // Redraw header borders
                    doc.strokeColor('black')
                       .moveTo(tableLeft, headerY - 5)
                       .lineTo(tableRight, headerY - 5)
                       .stroke()
                       
                       .moveTo(tableLeft, headerY + 20)
                       .lineTo(tableRight, headerY + 20)
                       .stroke();
                       
                    [...columnPositions, tableRight].forEach(x => {
                        doc.moveTo(x, headerY - 5)
                           .lineTo(x, headerY + 20)
                           .stroke();
                    });
                    
                    currentY = doc.y;
                }
            });
            
            doc.moveDown();
        } else {
            doc.text('該当データなし', { align: 'center' });
        }

        doc.moveDown(2);

        // Add Expected Delivery Section
        doc.fontSize(14).text('★後30日以内分娩予定牛★');
        doc.moveDown();

        const recentlyInseminatedCows = cows.filter(cow => {
            const delivery = deliveryMap[cow._id.toString()];
            if (!delivery || !delivery.inseminationDates || delivery.inseminationDates.length === 0) {
                return false;
            }

            const lastAIDate = new Date(delivery.inseminationDates[delivery.inseminationDates.length - 1]);
            // Calculate expected delivery date (approximately 40 days after AI)
            const expectedDeliveryDate = new Date(lastAIDate);
            expectedDeliveryDate.setDate(expectedDeliveryDate.getDate() + 40);
            
            
            const daysUntilDelivery = Math.floor((expectedDeliveryDate - reportDate) / (1000 * 60 * 60 * 24));
            return daysUntilDelivery >= 0 && daysUntilDelivery <= 30;
        }).sort((a, b) => {
            const deliveryA = deliveryMap[a._id.toString()];
            const deliveryB = deliveryMap[b._id.toString()];
            const lastAIDateA = new Date(deliveryA.inseminationDates[deliveryA.inseminationDates.length - 1]);
            const lastAIDateB = new Date(deliveryB.inseminationDates[deliveryB.inseminationDates.length - 1]);
            
            // Calculate expected delivery dates
            const expectedDateA = new Date(lastAIDateA);
            expectedDateA.setDate(expectedDateA.getDate() + 40);
            const expectedDateB = new Date(lastAIDateB);
            expectedDateB.setDate(expectedDateB.getDate() + 40);
            
            return expectedDateA - expectedDateB; // Sort by earliest expected delivery date
        });

        if (recentlyInseminatedCows.length > 0) {
            // Create table header
            doc.fontSize(12);
            const headerY = doc.y;
            const tableLeft = 50;
            const tableRight = 550;
            const columnPositions = [50, 100, 200, 300, 400, 500];
            
            // Add header background
            doc.save()
               .fillColor('#e8f4f8')
               .rect(tableLeft, headerY - 5, tableRight - tableLeft, 25)
               .fill()
               .restore();
            
            // Draw table header text
            doc.fillColor('black')
               .text('番号', 50, headerY, { width: 50, align: 'center' })
               .text('個体番号', 100, headerY, { width: 100, align: 'center' })
               .text('産次', 200, headerY, { width: 100, align: 'center' })
               .text('最終AI日', 300, headerY, { width: 100, align: 'center' })
               .text('分娩予定日', 400, headerY, { width: 100, align: 'center' })
               .text('残り日数', 500, headerY, { width: 50, align: 'center' });

            // Draw borders
            doc.strokeColor('black')    
               .moveTo(tableLeft, headerY - 5)
               .lineTo(tableRight, headerY - 5)
               .stroke()
               .moveTo(tableLeft, headerY + 20)
               .lineTo(tableRight, headerY + 20)
               .stroke();
            
            [...columnPositions, tableRight].forEach(x => {
                doc.moveTo(x, headerY - 5)
                   .lineTo(x, headerY + 20)
                   .stroke();
            });
            
            let currentY = doc.y;

            // Add each cow to the table
            recentlyInseminatedCows.forEach((cow, index) => {
                const delivery = deliveryMap[cow._id.toString()];
                const lastAIDate = new Date(delivery.inseminationDates[delivery.inseminationDates.length - 1]);
                
                // Calculate expected delivery date
                const expectedDeliveryDate = new Date(lastAIDate);
                expectedDeliveryDate.setDate(expectedDeliveryDate.getDate() + 40);
                
                const daysUntilDelivery = Math.floor((expectedDeliveryDate - reportDate) / (1000 * 60 * 60 * 24));

                const rowY = currentY;
                const rowHeight = 25;
                const textY = rowY + (rowHeight - doc.currentLineHeight()) / 2;

                // Draw row content
                doc.text(String(index + 1), 50, textY, { width: 50, align: 'center' });
                doc.text(cow.shortId || cow.fullId, 100, textY, { width: 100, align: 'center' });
                doc.text(delivery.deliveryCount?.toString() || '1', 200, textY, { width: 100, align: 'center' });
                doc.text(lastAIDate.toLocaleDateString('ja-JP'), 300, textY, { width: 100, align: 'center' });
                doc.text(expectedDeliveryDate.toLocaleDateString('ja-JP'), 400, textY, { width: 100, align: 'center' });
                doc.text(daysUntilDelivery.toString(), 500, textY, { width: 50, align: 'center' });

                // Draw row borders
                doc.moveTo(tableLeft, rowY + rowHeight)
                   .lineTo(tableRight, rowY + rowHeight)
                   .stroke();

                [...columnPositions, tableRight].forEach(x => {
                    doc.moveTo(x, rowY)
                       .lineTo(x, rowY + rowHeight)
                       .stroke();
                });

                currentY = rowY + rowHeight;
                doc.x = doc.page.margins.left;

                if (currentY + rowHeight > doc.page.height - doc.page.margins.bottom) {
                    // Add a new page
                    doc.addPage();
                    
                    // Reset currentY to top of new page
                    currentY = doc.page.margins.top;
                    
                    // Redraw the table header on new page
                    const headerY = currentY;
                    
                    // Add header background
                    doc.save()
                       .fillColor('#e8f4f8')
                       .rect(tableLeft, headerY - 5, tableRight - tableLeft, 25)
                       .fill()
                       .restore();
                    
                    // Redraw header text
                    doc.fillColor('black')
                       .text('番号', 50, headerY, { width: 50, align: 'center' })
                       .text('個体番号', 100, headerY, { width: 100, align: 'center' })
                       .text('産次', 200, headerY, { width: 100, align: 'center' })
                       .text('最終AI日', 300, headerY, { width: 100, align: 'center' })
                       .text('分娩予定日', 400, headerY, { width: 100, align: 'center' })
                       .text('残り日数', 500, headerY, { width: 50, align: 'center' });
                    
                    // Redraw header borders
                    doc.strokeColor('black')
                       .moveTo(tableLeft, headerY - 5)
                       .lineTo(tableRight, headerY - 5)
                       .stroke()
                       
                       .moveTo(tableLeft, headerY + 20)
                       .lineTo(tableRight, headerY + 20)
                       .stroke();
                       
                    [...columnPositions, tableRight].forEach(x => {
                        doc.moveTo(x, headerY - 5)
                           .lineTo(x, headerY + 20)
                           .stroke();
                    });
                    
                    currentY = doc.y;
                }
            });
            
            doc.moveDown();
        } else {
            doc.text('該当データなし', { align: 'center' });
        }

        doc.moveDown(2);

        // Add Expected Delivery Section for next month
        doc.fontSize(14).text('★前1ヶ月分娩予定牛★');
        doc.moveDown();

        const nextMonthDeliveryCows = cows.filter(cow => {
            const delivery = deliveryMap[cow._id.toString()];
            if (!delivery || !delivery.inseminationDates || delivery.inseminationDates.length === 0) {
                return false;
            }

            const lastAIDate = new Date(delivery.inseminationDates[delivery.inseminationDates.length - 1]);
            // Calculate expected delivery date (approximately 280 days after AI)
            const expectedDeliveryDate = new Date(lastAIDate);
            expectedDeliveryDate.setDate(expectedDeliveryDate.getDate() + 40);
            
            const daysUntilDelivery = Math.floor((expectedDeliveryDate - reportDate) / (1000 * 60 * 60 * 24));
            return daysUntilDelivery >= 0 && daysUntilDelivery <= 30;
        }).sort((a, b) => {
            const deliveryA = deliveryMap[a._id.toString()];
            const deliveryB = deliveryMap[b._id.toString()];
            const lastAIDateA = new Date(deliveryA.inseminationDates[deliveryA.inseminationDates.length - 1]);
            const lastAIDateB = new Date(deliveryB.inseminationDates[deliveryB.inseminationDates.length - 1]);
            
            // Calculate expected delivery dates
            const expectedDateA = new Date(lastAIDateA);
            expectedDateA.setDate(expectedDateA.getDate() + 40);
            const expectedDateB = new Date(lastAIDateB);
            expectedDateB.setDate(expectedDateB.getDate() + 40);
            
            return expectedDateA - expectedDateB; // Sort by earliest expected delivery date
        });

        if (nextMonthDeliveryCows.length > 0) {
            // Create table header
            doc.fontSize(12);
            const headerY = doc.y;
            const tableLeft = 50;
            const tableRight = 550;
            const columnPositions = [50, 100, 200, 300, 400, 500];
            
            // Add header background
            doc.save()
               .fillColor('#e8f4f8')
               .rect(tableLeft, headerY - 5, tableRight - tableLeft, 25)
               .fill()
               .restore();
            
            // Draw table header text
            doc.fillColor('black')
               .text('番号', 50, headerY, { width: 50, align: 'center' })
               .text('個体番号', 100, headerY, { width: 100, align: 'center' })
               .text('産次', 200, headerY, { width: 100, align: 'center' })
               .text('最終AI日', 300, headerY, { width: 100, align: 'center' })
               .text('分娩予定日', 400, headerY, { width: 100, align: 'center' })
               .text('残り日数', 500, headerY, { width: 50, align: 'center' });

            // Draw borders
            doc.strokeColor('black')    
               .moveTo(tableLeft, headerY - 5)
               .lineTo(tableRight, headerY - 5)
               .stroke()
               .moveTo(tableLeft, headerY + 20)
               .lineTo(tableRight, headerY + 20)
               .stroke();
            
            [...columnPositions, tableRight].forEach(x => {
                doc.moveTo(x, headerY - 5)
                   .lineTo(x, headerY + 20)
                   .stroke();
            });
            
            let currentY = doc.y;

            // Add each cow to the table
            nextMonthDeliveryCows.forEach((cow, index) => {
                const delivery = deliveryMap[cow._id.toString()];
                const lastAIDate = new Date(delivery.inseminationDates[delivery.inseminationDates.length - 1]);
                
                // Calculate expected delivery date (40 days after AI)
                const expectedDeliveryDate = new Date(lastAIDate);
                expectedDeliveryDate.setDate(expectedDeliveryDate.getDate() + 40);
                
                const daysUntilDelivery = Math.floor((expectedDeliveryDate - reportDate) / (1000 * 60 * 60 * 24));

                const rowY = currentY;
                const rowHeight = 25;
                const textY = rowY + (rowHeight - doc.currentLineHeight()) / 2;

                // Draw row content
                doc.text(String(index + 1), 50, textY, { width: 50, align: 'center' });
                doc.text(cow.shortId || cow.fullId, 100, textY, { width: 100, align: 'center' });
                doc.text(delivery.deliveryCount?.toString() || '1', 200, textY, { width: 100, align: 'center' });
                doc.text(lastAIDate.toLocaleDateString('ja-JP'), 300, textY, { width: 100, align: 'center' });
                doc.text(expectedDeliveryDate.toLocaleDateString('ja-JP'), 400, textY, { width: 100, align: 'center' });
                doc.text(daysUntilDelivery.toString(), 500, textY, { width: 50, align: 'center' });

                // Draw row borders
                doc.moveTo(tableLeft, rowY + rowHeight)
                   .lineTo(tableRight, rowY + rowHeight)
                   .stroke();

                [...columnPositions, tableRight].forEach(x => {
                    doc.moveTo(x, rowY)
                       .lineTo(x, rowY + rowHeight)
                       .stroke();
                });

                currentY = rowY + rowHeight;
                doc.x = doc.page.margins.left;

                if (currentY + rowHeight > doc.page.height - doc.page.margins.bottom) {
                    // Add a new page
                    doc.addPage();
                    
                    // Reset currentY to top of new page
                    currentY = doc.page.margins.top;
                    
                    // Redraw the table header on new page
                    const headerY = currentY;
                    
                    // Add header background
                    doc.save()
                       .fillColor('#e8f4f8')
                       .rect(tableLeft, headerY - 5, tableRight - tableLeft, 25)
                       .fill()
                       .restore();
                    
                    // Redraw header text
                    doc.fillColor('black')
                       .text('番号', 50, headerY, { width: 50, align: 'center' })
                       .text('個体番号', 100, headerY, { width: 100, align: 'center' })
                       .text('産次', 200, headerY, { width: 100, align: 'center' })
                       .text('最終AI日', 300, headerY, { width: 100, align: 'center' })
                       .text('分娩予定日', 400, headerY, { width: 100, align: 'center' })
                       .text('残り日数', 500, headerY, { width: 50, align: 'center' });
                    
                    // Redraw header borders
                    doc.strokeColor('black')
                       .moveTo(tableLeft, headerY - 5)
                       .lineTo(tableRight, headerY - 5)
                       .stroke()
                       
                       .moveTo(tableLeft, headerY + 20)
                       .lineTo(tableRight, headerY + 20)
                       .stroke();
                       
                    [...columnPositions, tableRight].forEach(x => {
                        doc.moveTo(x, headerY - 5)
                           .lineTo(x, headerY + 20)
                           .stroke();
                    });
                    
                    currentY = doc.y;
                }
            });
            
            doc.moveDown();
        } else {
            doc.text('該当データなし', { align: 'center' });
        }

        doc.moveDown(2);
        // Add Drying Cows Section
        doc.fontSize(14).text('★乾乳予定牛★');
        doc.moveDown();
        doc.fontSize(12).text(`分娩予定 ${dryingDays} 日前的`, { align: 'center', underline: true });
        doc.moveDown();

        const dryingCows = cows.filter(cow => {
            const delivery = deliveryMap[cow._id.toString()];
            if (!delivery || !delivery.isPregnant || !delivery.expectedDeliveryDate) {
                return false;
            }

            const expectedDate = new Date(delivery.expectedDeliveryDate);
            const daysUntilDelivery = Math.floor((expectedDate - reportDate) / (1000 * 60 * 60 * 24));
            return daysUntilDelivery >= 30 && daysUntilDelivery <= dryingDays;
        }).sort((a, b) => {
            const deliveryA = deliveryMap[a._id.toString()];
            const deliveryB = deliveryMap[b._id.toString()];
            const dateA = new Date(deliveryA.expectedDeliveryDate);
            const dateB = new Date(deliveryB.expectedDeliveryDate);
            return dateA - dateB;
        });

        if (dryingCows.length > 0) {
            // Create table header
            doc.fontSize(12);
            const headerY = doc.y;
            const tableLeft = 50;
            const tableRight = 550;
            const columnPositions = [50, 100, 200, 300, 400, 500];
            
            // Add header background
            doc.save()
               .fillColor('#e8f4f8')
               .rect(tableLeft, headerY - 5, tableRight - tableLeft, 25)
               .fill()
               .restore();
            
            // Draw table header text
            doc.fillColor('black')
               .text('番号', 50, headerY, { width: 50, align: 'center' })
               .text('個体番号', 100, headerY, { width: 100, align: 'center' })
               .text('産次', 200, headerY, { width: 100, align: 'center' })
               .text('分娩予定日', 300, headerY, { width: 100, align: 'center' })
               .text('残り日数', 400, headerY, { width: 100, align: 'center' })
               .text('備考', 500, headerY, { width: 50, align: 'center' });

            // Draw borders
            doc.strokeColor('black')    
               .moveTo(tableLeft, headerY - 5)
               .lineTo(tableRight, headerY - 5)
               .stroke()
               .moveTo(tableLeft, headerY + 20)
               .lineTo(tableRight, headerY + 20)
               .stroke();
            
            [...columnPositions, tableRight].forEach(x => {
                doc.moveTo(x, headerY - 5)
                   .lineTo(x, headerY + 20)
                   .stroke();
            });
            
            let currentY = doc.y;

            // Add each cow to the table
            dryingCows.forEach((cow, index) => {
                const delivery = deliveryMap[cow._id.toString()];
                const expectedDate = new Date(delivery.expectedDeliveryDate);
                const daysUntilDelivery = Math.floor((expectedDate - reportDate) / (1000 * 60 * 60 * 24));

                const rowY = currentY;
                const rowHeight = 25;
                const textY = rowY + (rowHeight - doc.currentLineHeight()) / 2;

                // Draw row content
                doc.text(String(index + 1), 50, textY, { width: 50, align: 'center' });
                doc.text(cow.shortId || cow.fullId, 100, textY, { width: 100, align: 'center' });
                doc.text(delivery.deliveryCount?.toString() || '1', 200, textY, { width: 100, align: 'center' });
                doc.text(expectedDate.toLocaleDateString('ja-JP'), 300, textY, { width: 100, align: 'center' });
                doc.text(daysUntilDelivery.toString(), 400, textY, { width: 100, align: 'center' });
                doc.text('', 500, textY, { width: 50, align: 'center' }); // Empty memo column

                // Draw row borders
                doc.moveTo(tableLeft, rowY + rowHeight)
                   .lineTo(tableRight, rowY + rowHeight)
                   .stroke();

                [...columnPositions, tableRight].forEach(x => {
                    doc.moveTo(x, rowY)
                       .lineTo(x, rowY + rowHeight)
                       .stroke();
                });

                currentY = rowY + rowHeight;
                doc.x = doc.page.margins.left;

                if (currentY + rowHeight > doc.page.height - doc.page.margins.bottom) {
                    // Add a new page
                    doc.addPage();
                    
                    // Reset currentY to top of new page
                    currentY = doc.page.margins.top;
                    
                    // Redraw the table header on new page
                    const headerY = currentY;
                    
                    // Add header background
                    doc.save()
                       .fillColor('#e8f4f8')
                       .rect(tableLeft, headerY - 5, tableRight - tableLeft, 25)
                       .fill()
                       .restore();
                    
                    // Redraw header text
                    doc.fillColor('black')
                       .text('番号', 50, headerY, { width: 50, align: 'center' })
                       .text('個体番号', 100, headerY, { width: 100, align: 'center' })
                       .text('産次', 200, headerY, { width: 100, align: 'center' })
                       .text('分娩予定日', 300, headerY, { width: 100, align: 'center' })
                       .text('残り日数', 400, headerY, { width: 100, align: 'center' })
                       .text('備考', 500, headerY, { width: 50, align: 'center' });
                    
                    // Redraw header borders
                    doc.strokeColor('black')
                       .moveTo(tableLeft, headerY - 5)
                       .lineTo(tableRight, headerY - 5)
                       .stroke()
                       
                       .moveTo(tableLeft, headerY + 20)
                       .lineTo(tableRight, headerY + 20)
                       .stroke();
                       
                    [...columnPositions, tableRight].forEach(x => {
                        doc.moveTo(x, headerY - 5)
                           .lineTo(x, headerY + 20)
                           .stroke();
                    });
                    
                    currentY = doc.y;
                }
            });
            
            doc.moveDown();
        } else {
            doc.text('該当データなし', { align: 'center' });
        }

        // Finalize the PDF
        doc.end();
    } catch (error) {
        console.error('Error generating reports:', error);
        res.status(400).json({ message: error.message });
    }
};

const generateCattleList = async (req, res) => {
    try {
        const { date } = req.body;
        const reportDate = new Date(date);
        
        // Get all cows for the user with delivery data
        const cows = await Cow.find({ user: req.user._id });
        const deliveryData = await Delivery.find({ 
            cowId: { $in: cows.map(cow => cow._id) },
            user: req.user._id 
        });
        const user = await User.findById(req.user._id);

        // Create delivery map
        const deliveryMap = deliveryData.reduce((map, delivery) => {
            map[delivery.cowId.toString()] = delivery;
            return map;
        }, {});

        // Create PDF document with updated margin
        const doc = new PDFDocument({
            autoFirstPage: true,
            size: 'A4',
            margin: 30, // Changed from 50 to 30
            info: {
                Title: `Cattle List - ${date}`,
                Author: user.name,
            }
        });

        // Register fonts
        doc.registerFont('JapaneseRegular', 'fonts/NotoSansJP-Regular.ttf');
        doc.registerFont('JapaneseBold', 'fonts/NotoSansJP-Bold.ttf');
        doc.font('JapaneseRegular');

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=cattle-list-${date}.pdf`);
        doc.pipe(res);

        // Add title and header
        doc.fontSize(20)
           .font('JapaneseBold')
           .text('個体状況の一覧(牛群一覧)', { align: 'center' });
        doc.fontSize(12)
           .text(`農家名: ${user.name}`, { continued: true })
           .text(`検診日: ${reportDate.toLocaleDateString('ja-JP')}`, { align: 'right' });
        doc.moveDown(2);

        // Create table header with smaller font size and adjusted column widths
        const tableHeaders = [
            '番号', '個体番号', '産次', '最終分娩日', '分娩後', 'VMP', 
            '初回AI日', '初回AI', '最終AI日', 'AI回数', '妊否', 'ペナル', '分娩予定日',
            '受胎まで', '受胎までAI'
        ];
        // Adjusted column widths to fit within A4 width (approximately 595 points - margins)
        const columnWidths = [
            20, 60, 25, 50, 30, 25,  // Reduced widths for first 6 columns
            50, 30, 45, 25, 20, 25, 45, // Reduced widths for middle columns
            40, 45  // Reduced widths for last 2 columns
        ];
        let startX = 30;
        let startY = doc.y;
        const tableWidth = columnWidths.reduce((sum, width) => sum + width, 0);

        // Set smaller font size for table
        doc.fontSize(8);  // Reduced from 12 to 8

        // Draw table header background
        doc.save()
           .fillColor('#e8f4f8')
           .rect(startX, startY, tableWidth, 15)  // Reduced height from 20 to 15
           .fill()
           .restore();

        // Draw table header
        doc.font('JapaneseBold');
        tableHeaders.forEach((header, i) => {
            doc.text(header, startX, startY + 3, {  // Added +3 for vertical centering
                width: columnWidths[i],
                align: 'center'
            });
            
            // Draw vertical borders for header
            doc.strokeColor('black')
               .moveTo(startX, startY)
               .lineTo(startX, startY + 15)  // Reduced height from 20 to 15
               .stroke();
            
            startX += columnWidths[i];
        });

        // Draw final vertical border for header
        doc.strokeColor('black')
           .moveTo(startX, startY)
           .lineTo(startX, startY + 15)  // Reduced height from 20 to 15
           .stroke();

        // Draw horizontal borders for header
        doc.strokeColor('black')
           .moveTo(30, startY) // Changed from 50 to 30
           .lineTo(30 + tableWidth, startY) // Changed from 50 to 30
           .stroke()
           .moveTo(30, startY + 15) // Changed from 50 to 30
           .lineTo(30 + tableWidth, startY + 15) // Changed from 50 to 30
           .stroke();

        // Add cow data with updated row height
        doc.font('JapaneseRegular');
        startY += 15;  // Reduced from 20 to 15
        cows.forEach((cow, index) => {
            const delivery = deliveryMap[cow._id.toString()];
            startX = 30;
            const rowHeight = 15;  // Reduced from 20 to 15

            // Calculate days since last delivery
            const lastDeliveryDate = delivery?.lastDeliveryDate ? new Date(delivery.lastDeliveryDate[delivery.lastDeliveryDate.length - 1]) : null;
            const daysSinceDelivery = lastDeliveryDate && !isNaN(lastDeliveryDate.getTime()) ? 
                Math.floor((reportDate - lastDeliveryDate) / (1000 * 60 * 60 * 24)) : '-';

            // Calculate AI related data
            const firstAIDate = delivery?.inseminationDates?.[0] ? 
                new Date(delivery.inseminationDates[0]) : null;
            const lastAIDate = delivery?.inseminationDates?.length > 0 ? 
                new Date(delivery.inseminationDates[delivery.inseminationDates.length - 1]) : null;
            const daysAfterFirstAI = firstAIDate ? 
                Math.floor((reportDate - firstAIDate) / (1000 * 60 * 60 * 24)) : '';
            const aiCount = delivery?.inseminationDates?.length || 0;

            // Row data array
            const rowData = [
                String(index + 1),                                    // 番号
                cow.name + ' ' + cow.shortId || cow.fullId,          // 個体番号
                delivery?.lastDeliveryDate?.length || '0',           // 産次
                lastDeliveryDate && !isNaN(lastDeliveryDate.getTime()) ? 
                    lastDeliveryDate.toLocaleDateString('ja-JP') : '-', // 最終分娩日
                daysSinceDelivery,                                   // 分娩後(日)
                delivery?.lastDeliveryDate?.length != 0 ? "60" : delivery?.vmpScore || '',                            // VMP
                firstAIDate?.toLocaleDateString('ja-JP') || '',      // 初回AI日
                daysAfterFirstAI || '',                              // 初回AI後(日)
                lastAIDate?.toLocaleDateString('ja-JP') || '',       // 最終AI日
                aiCount || '',                                       // AI回数
                delivery?.pregnancyStatus == '+' ? '〇' : '×',                   // 妊否
                delivery?.penaltyScore || '',                        // ペナル
                lastDeliveryDate && !isNaN(lastDeliveryDate.getTime()) ? 
                    new Date(lastDeliveryDate.getTime() + 40 * 24 * 60 * 60 * 1000).toLocaleDateString('ja-JP') : '-', // 分娩予定日
                delivery?.daysToConception || '',                    // 受胎まで(日)
                delivery?.aiCountToConception || ''                  // 受胎までAI
            ];

            // Draw row data
            let currentX = startX;
            rowData.forEach((value, i) => {
                doc.text(value, currentX, startY + 3, {  // Added +3 for vertical centering
                    width: columnWidths[i],
                    align: 'center'
                });
                currentX += columnWidths[i];
            });

            // Draw vertical borders for this row
            currentX = startX;
            columnWidths.forEach(width => {
                doc.strokeColor('black')
                   .moveTo(currentX, startY)
                   .lineTo(currentX, startY + rowHeight)
                   .stroke();
                currentX += width;
            });

            // Draw final vertical border
            doc.strokeColor('black')
               .moveTo(currentX, startY)
               .lineTo(currentX, startY + rowHeight)
               .stroke();

            // Draw horizontal border below the row
            doc.strokeColor('black')
               .moveTo(30, startY + rowHeight) // Changed from 50 to 30
               .lineTo(30 + tableWidth, startY + rowHeight) // Changed from 50 to 30
               .stroke();

            startY += rowHeight;

            // Update page break check with new measurements
            if (startY > doc.page.height - 50) {  // Reduced margin from 100 to 50
                doc.addPage();
                startY = 50;
                startX = 30;
                
                // Redraw header on new page with updated measurements
                startX = 30;
                
                // Draw header background
                doc.save()
                   .fillColor('#e8f4f8')
                   .rect(startX, startY, tableWidth, 15)  // Updated height
                   .fill()
                   .restore();

                // Draw header text and borders
                doc.font('JapaneseBold');
                tableHeaders.forEach((header, i) => {
                    doc.text(header, startX, startY + 3, {  // Added +3 for vertical centering
                        width: columnWidths[i],
                        align: 'center'
                    });
                    
                    // Draw vertical borders
                    doc.strokeColor('black')
                       .moveTo(startX, startY)
                       .lineTo(startX, startY + 15)  // Reduced height from 20 to 15
                       .stroke();
                    
                    startX += columnWidths[i];
                });

                // Draw final vertical border
                doc.strokeColor('black')
                   .moveTo(startX, startY)
                   .lineTo(startX, startY + 15)  // Reduced height from 20 to 15
                   .stroke();

                // Draw horizontal borders for new page
                doc.strokeColor('black')
                   .moveTo(30, startY) // Changed from 50 to 30
                   .lineTo(30 + tableWidth, startY) // Changed from 50 to 30
                   .stroke()
                   .moveTo(30, startY + 15) // Changed from 50 to 30
                   .lineTo(30 + tableWidth, startY + 15) // Changed from 50 to 30
                   .stroke();

                doc.font('JapaneseRegular');
                startY += 15;  // Updated increment
            }
        });

        // Finalize PDF
        doc.end();

    } catch (error) {
        console.error('Error generating cattle list:', error);
        res.status(400).json({ message: error.message });
    }
};

const generateDeliveryDistribution = async (req, res) => {
    try {
        const { date } = req.body;
        const reportDate = new Date(date);
        
        // Get all cows for the user
        const cows = await Cow.find({ user: req.user._id });
        const deliveryData = await Delivery.find({ 
            cowId: { $in: cows.map(cow => cow._id) },
            user: req.user._id 
        });
        const user = await User.findById(req.user._id);

        // Create delivery map
        const deliveryMap = deliveryData.reduce((map, delivery) => {
            map[delivery.cowId.toString()] = delivery;
            return map;
        }, {});

        // Calculate delivery distribution
        const distributionData = Array(13).fill(0); // 0-12 deliveries
        let totalCows = 0;

        cows.forEach(cow => {
            const delivery = deliveryMap[cow._id.toString()];
            const deliveryCount = delivery?.lastDeliveryDate?.length || 0;
            if (deliveryCount <= 12) {
                distributionData[deliveryCount]++;
                totalCows++;
            }
        });

        // Calculate age distribution (0-12 years)
        const ageDistributionData = Array(13).fill(0);
        let totalAgeCows = 0;

        cows.forEach(cow => {
            if (cow.birthDate) {
                const age = Math.floor((reportDate - new Date(cow.birthDate)) / (365.25 * 24 * 60 * 60 * 1000));
                if (age >= 0 && age <= 12) {
                    ageDistributionData[age]++;
                    totalAgeCows++;
                }
            }
        });

        // Calculate percentages for both distributions
        const deliveryPercentages = distributionData.map(count => 
            ((count / totalCows) * 100).toFixed(1)
        );
        const agePercentages = ageDistributionData.map(count => 
            ((count / totalAgeCows) * 100).toFixed(1)
        );

        // Create PDF document
        const doc = new PDFDocument({
            autoFirstPage: true,
            size: 'A4',
            margin: 50
        });

        // Register fonts
        doc.registerFont('JapaneseRegular', 'fonts/NotoSansJP-Regular.ttf');
        doc.registerFont('JapaneseBold', 'fonts/NotoSansJP-Bold.ttf');

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=age-distribution-${date}.pdf`);
        doc.pipe(res);

        // Add title and header
        doc.fontSize(20)
           .font('fonts/NotoSansJP-Bold.ttf')
           .text('産次・年齢構成', { align: 'center' });
        doc.fontSize(12)
           .text(`農家名: ${user.name}`, { continued: true })
           .text(`検診日: ${reportDate.toLocaleDateString('ja-JP')}`, { align: 'right' });
        doc.moveDown(4);

        // Draw graph
        const graphWidth = 500;
        const graphHeight = 300;
        const marginLeft = 50;
        const marginBottom = 50;
        const startY = doc.y;

        // Draw Y-axis with percentage markers and grid lines
        doc.strokeColor('black')
           .moveTo(marginLeft, startY)
           .lineTo(marginLeft, startY + graphHeight)
           .stroke();

        // Add percentage markers and grid lines
        const percentageSteps = 5;
        for (let i = 0; i <= percentageSteps; i++) {
            const percentage = (100 / percentageSteps) * (percentageSteps - i);
            const yPosition = startY + (graphHeight * i / percentageSteps);
            
            doc.fontSize(8)
               .text(
                   `${percentage}`,
                   marginLeft - 35, 
                   yPosition - 4, 
                   { width: 20, align: 'right' }
               )
               .text(
                   '%',
                   marginLeft - 15,
                   yPosition - 4,
                   { width: 10, align: 'left' }
               );
            
            doc.strokeColor('#CCCCCC')
               .dash(5, { space: 5 })
               .moveTo(marginLeft, yPosition)
               .lineTo(marginLeft + graphWidth, yPosition)
               .stroke()
               .undash();
        }

        // Draw X-axis
        doc.strokeColor('black')
           .moveTo(marginLeft, startY + graphHeight)
           .lineTo(marginLeft + graphWidth, startY + graphHeight)
           .stroke();

        // Draw bars for both distributions
        const barWidth = (graphWidth / 13) / 2;
        
        // Draw delivery distribution bars
        deliveryPercentages.forEach((percentage, index) => {
            const barHeight = (percentage / 100) * graphHeight;
            const x = marginLeft + (index * (barWidth * 2));
            const y = startY + graphHeight - barHeight;

            doc.rect(x, y, barWidth - 1, barHeight)
               .fillColor('#6495ED')
               .fill();

            if (parseFloat(percentage) > 0) {
                doc.fillColor('#000000')
                   .fontSize(8)
                   .text(percentage + '%', x - 5, y - 15, { width: barWidth * 2, align: 'center' });
            }
        });

        // Draw age distribution bars
        agePercentages.forEach((percentage, index) => {
            const barHeight = (percentage / 100) * graphHeight;
            const x = marginLeft + (index * (barWidth * 2)) + barWidth;
            const y = startY + graphHeight - barHeight;

            doc.rect(x, y, barWidth - 1, barHeight)
               .fillColor('#FF7F50')
               .fill();

            if (parseFloat(percentage) > 0) {
                doc.fillColor('#000000')
                   .fontSize(8)
                   .text(percentage + '%', x - 5, y - 25, { width: barWidth * 2, align: 'center' });
            }

            // Add x-axis label
            doc.fillColor('#000000')
               .text(index.toString(), x - barWidth, startY + graphHeight + 5, { width: barWidth * 2, align: 'center' });
            doc.x = doc.page.margins.left;
        });

        doc.moveDown(2);

        // Add axis labels
        doc.fontSize(10)
           .fillColor('#000000')
           .text('産次数/年齢', { align: 'center' })
           .rotate(-90)
           .text('割合(%)', marginLeft - 30, startY + graphHeight / 2)
           .rotate(90);

        // Add legend
        const legendY = startY - 20;
        // Delivery distribution legend
        doc.rect(marginLeft, legendY, 15, 15)
           .fillColor('#6495ED')
           .fill();
        doc.fillColor('black')
           .text('産次分布', marginLeft + 20, legendY + 3);
        // Age distribution legend
        doc.rect(marginLeft + 100, legendY, 15, 15)
           .fillColor('#FF7F50')
           .fill();
        doc.fillColor('black')
           .text('年齢分布', marginLeft + 120, legendY + 3);

        doc.end();
    } catch (error) {
        console.error('Error generating age distribution:', error);
        res.status(400).json({ message: error.message });
    }
};

// Helper function to calculate monthly JMR
const calculateMonthlyJMR = (deliveryData, date) => {
    // Filter deliveries for the specific month
    const monthDeliveries = deliveryData.filter(delivery => {
        const lastDeliveryDate = delivery.lastDeliveryDate && 
                                delivery.lastDeliveryDate.length > 0 && 
                                new Date(delivery.lastDeliveryDate[delivery.lastDeliveryDate.length - 1]);
        return lastDeliveryDate && 
               lastDeliveryDate.getMonth() === date.getMonth() && 
               lastDeliveryDate.getFullYear() === date.getFullYear();
    });

    // Initialize metrics object
    const metrics = {
        totalCows: monthDeliveries.length,
        jmr: 0,
        daysToFirstAI: 0,
        deliveryInterval: 0,
        daysOpen: 0,
        aiCount: 0,
        firstAIConceptionRate: 0,
        conceptionRate: 0,
        averageParity: 0
    };

    let totalDaysToFirstAI = 0;
    let validFirstAICount = 0;

    monthDeliveries.forEach(delivery => {
        // Calculate days to first AI - Updated logic
        if (delivery.lastDeliveryDate?.length > 0 && delivery.inseminationDates?.length > 0) {
            const lastDeliveryDate = new Date(delivery.lastDeliveryDate[delivery.lastDeliveryDate.length - 1]);
            
            // Find the first AI date that comes after the last delivery
            const firstAIAfterDelivery = delivery.inseminationDates.find(aiDate => 
                new Date(aiDate) > lastDeliveryDate
            );

            if (firstAIAfterDelivery) {
                const daysToFirstAI = Math.floor(
                    (new Date(firstAIAfterDelivery) - lastDeliveryDate) / (1000 * 60 * 60 * 24)
                );
                
                // Only count if the days are within a reasonable range (e.g., 0-200 days)
                if (daysToFirstAI > 0 && daysToFirstAI <= 200) {
                    totalDaysToFirstAI += daysToFirstAI;
                    validFirstAICount++;
                }
            }
        }

        // Calculate delivery interval
        if (delivery.lastDeliveryDate && delivery.lastDeliveryDate.length >= 2) {
            const lastTwo = delivery.lastDeliveryDate.slice(-2);
            const interval = Math.floor((new Date(lastTwo[1]) - new Date(lastTwo[0])) / (1000 * 60 * 60 * 24));
            if (interval > 0) {
                metrics.deliveryInterval += interval;
            }
        }

        // Calculate AI count and conception rates
        if (delivery.inseminationDates) {
            metrics.aiCount += delivery.inseminationDates.length;
            if (delivery.pregnancyStatus === '+') {
                metrics.conceptionRate++;
                if (delivery.aiCountToConception === 1) {
                    metrics.firstAIConceptionRate++;
                }
            }
        }

        // Calculate days open
        if (delivery.daysToConception) {
            metrics.daysOpen += delivery.daysToConception;
        }

        // Calculate parity
        metrics.averageParity += delivery.lastDeliveryDate?.length || 0;
    });

    // Calculate average days to first AI
    if (validFirstAICount > 0) {
        metrics.daysToFirstAI = Math.round(totalDaysToFirstAI / validFirstAICount);
    }

    // Calculate averages
    if (monthDeliveries.length > 0) {
        metrics.deliveryInterval = Math.round(metrics.deliveryInterval / monthDeliveries.length);
        metrics.daysOpen = Math.round(metrics.daysOpen / monthDeliveries.length);
        metrics.aiCount = (metrics.aiCount / monthDeliveries.length).toFixed(1);
        metrics.firstAIConceptionRate = ((metrics.firstAIConceptionRate / monthDeliveries.length) * 100).toFixed(1);
        metrics.conceptionRate = ((metrics.conceptionRate / monthDeliveries.length) * 100).toFixed(1);
        metrics.averageParity = (metrics.averageParity / monthDeliveries.length).toFixed(1);

        // Calculate JMR based on the metrics
        metrics.jmr = (
            (100 - metrics.daysToFirstAI) * 0.3 + 
            (100 - metrics.daysOpen) * 0.3 + 
            metrics.firstAIConceptionRate * 0.2 + 
            metrics.conceptionRate * 0.2
        ) / 10;
    }

    return metrics;
};

// Update the generateJMRGraph function
const generateJMRGraph = async (req, res) => {
    try {
        const { date } = req.body;
        const reportDate = new Date(date);
        
        // Get all cows and delivery data for the user
        const cows = await Cow.find({ user: req.user._id });
        const deliveryData = await Delivery.find({ 
            cowId: { $in: cows.map(cow => cow._id) },
            user: req.user._id 
        });
        const user = await User.findById(req.user._id);

        // Create PDF document
        const doc = new PDFDocument({
            autoFirstPage: true,
            size: 'A4',
            margin: 50
        });

        // Register fonts
        doc.registerFont('JapaneseRegular', 'fonts/NotoSansJP-Regular.ttf');
        doc.registerFont('JapaneseBold', 'fonts/NotoSansJP-Bold.ttf');
        doc.font('JapaneseRegular'); // Set default font

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=jmr-report-${date}.pdf`);
        doc.pipe(res);

        // Add title and header
        doc.fontSize(20)
           .font('JapaneseBold') // Use registered font name
           .text('JMR レポート', { align: 'center' });
        doc.fontSize(12)
           .font('JapaneseRegular') // Switch back to regular font
           .text(`農家名: ${user.name}`, { continued: true })
           .text(`検診日: ${reportDate.toLocaleDateString('ja-JP')}`, { align: 'right' });
        doc.moveDown(2);

        // Calculate metrics for current month
        const currentMetrics = calculateMonthlyMetrics(deliveryData, reportDate);
        
        // Draw statistics table
        drawMetricsTable(doc, currentMetrics);
        doc.moveDown(2);

        // Calculate and draw graphs
        const monthlyData = calculateMonthlyData(deliveryData, reportDate, 12);
        
        // Draw JMR Graph
        let currentY = drawGraph(doc, {
            title: 'JMR (ポイント)',
            data: monthlyData.map(m => ({ date: m.date, value: m.jmr })),
            yMax: 40,
            yStep: 5,
            startY: doc.y
        });

        // Add spacing between graphs
        currentY += 30;

        // Draw First AI Days Graph
        currentY = drawGraph(doc, {
            title: '初回AIまでの日数 (日)',
            data: monthlyData.map(m => ({ date: m.date, value: m.daysToFirstAI })),
            yMax: 100,
            yStep: 10,
            startY: currentY
        });

        // Add spacing and check if we need a new page
        currentY += 30;
        if (currentY > doc.page.height - 300) {
            doc.addPage();
            currentY = 50;
        }

        // Draw Delivery Interval Graph
        currentY = drawGraph(doc, {
            title: '平均分娩間隔 (日)',
            data: monthlyData.map(m => ({ date: m.date, value: m.deliveryInterval })),
            yMax: 450,
            yStep: 50,
            startY: currentY
        });

        // Add spacing and check if we need a new page
        currentY += 30;
        if (currentY > doc.page.height - 300) {
            doc.addPage();
            currentY = 50;
        }

        // Draw Average AI Count Graph
        currentY = drawGraph(doc, {
            title: '平均AI回数 (回)',
            data: monthlyData.map(m => ({ date: m.date, value: m.aiCount })),
            yMax: 3,
            yStep: 0.5,
            startY: currentY
        });

        // Add new page for remaining graphs
        doc.addPage();
        currentY = 50;

        // Draw Average Days Open Graph
        currentY = drawGraph(doc, {
            title: '平均空胎日数 (日)',
            data: monthlyData.map(m => ({ date: m.date, value: m.daysOpen })),
            yMax: 200,
            yStep: 20,
            startY: currentY
        });

        // Add spacing and check if we need a new page
        currentY += 30;
        if (currentY > doc.page.height - 300) {
            doc.addPage();
            currentY = 50;
        }

        // Draw Conception Rate Graph
        currentY = drawGraph(doc, {
            title: '受胎率 (%)',
            data: monthlyData.map(m => ({ date: m.date, value: m.conceptionRate })),
            yMax: 90,
            yStep: 10,
            startY: currentY
        });

        // Add spacing and check if we need a new page
        currentY += 30;
        if (currentY > doc.page.height - 300) {
            doc.addPage();
            currentY = 50;
        }

        // Draw First AI Conception Rate Graph
        currentY = drawGraph(doc, {
            title: '初回受胎率 (%)',
            data: monthlyData.map(m => ({ date: m.date, value: m.firstAIConceptionRate })),
            yMax: 90,
            yStep: 10,
            startY: currentY
        });

        doc.end();

    } catch (error) {
        console.error('Error generating JMR report:', error);
        // Send error response before attempting to write to the response
        if (!res.headersSent) {
            res.status(500).json({ message: error.message });
        }
    }
};

// Helper function to calculate metrics for a specific month
const calculateMonthlyMetrics = (deliveryData, date) => {
    const experienced = { count: 0, metrics: initializeMetrics() };
    const inexperienced = { count: 0, metrics: initializeMetrics() };
    
    deliveryData.forEach(delivery => {
        const isExperienced = delivery.deliveryCount > 0;
        const target = isExperienced ? experienced : inexperienced;
        
        target.count++;
        updateMetrics(target.metrics, delivery, date);
    });

    return {
        experienced: calculateAverages(experienced),
        inexperienced: calculateAverages(inexperienced),
        total: calculateTotalMetrics(experienced, inexperienced)
    };
};

// Helper function to draw the metrics table
const drawMetricsTable = (doc, metrics) => {
    // Add title text above table
    doc.fontSize(14)
       .font('JapaneseBold')
       .fillColor('black')  // Set text color to black
       .text('経産牛グラフ', { align: 'center', underline: true });
    doc.moveDown();
    doc.font('JapaneseRegular')
       .fontSize(12);

    const headers = ['指標', '経産牛', '未経産牛', '全体'];
    const rows = [
        ['検診対象頭数', metrics.experienced.count, metrics.inexperienced.count, metrics.total.count],
        ['JMR', metrics.experienced.jmr.toFixed(1), metrics.inexperienced.jmr.toFixed(1), metrics.total.jmr.toFixed(1)],
        ['初回AIまでの日数', metrics.experienced.daysToFirstAI, metrics.inexperienced.daysToFirstAI, metrics.total.daysToFirstAI],
        ['平均分娩間隔', metrics.experienced.deliveryInterval, metrics.inexperienced.deliveryInterval, metrics.total.deliveryInterval],
        ['平均空胎日数', metrics.experienced.daysOpen, metrics.inexperienced.daysOpen, metrics.total.daysOpen],
        ['（年換算差）', `(${metrics.experienced.annualizedDiff || 0})`, `(${metrics.inexperienced.annualizedDiff || 0})`, `(${metrics.total.annualizedDiff || 0})`],
        ['平均AI回数', metrics.experienced.aiCount.toFixed(1), metrics.inexperienced.aiCount.toFixed(1), metrics.total.aiCount.toFixed(1)],
        ['初回受胎率', metrics.experienced.firstAIConceptionRate.toFixed(1), metrics.inexperienced.firstAIConceptionRate.toFixed(1), metrics.total.firstAIConceptionRate.toFixed(1)],
        ['受胎率', metrics.experienced.conceptionRate.toFixed(1), metrics.inexperienced.conceptionRate.toFixed(1), metrics.total.conceptionRate.toFixed(1)],
        ['平均産次', metrics.experienced.averageParity.toFixed(1), metrics.inexperienced.averageParity.toFixed(1), metrics.total.averageParity.toFixed(1)]
    ];

    const tableTop = doc.y;
    const columnWidth = 120;
    const rowHeight = 20;
    
    // Draw headers
    headers.forEach((header, i) => {
        // Draw header cell background and border
        doc.rect(50 + (i * columnWidth), tableTop, columnWidth, rowHeight)
           .fillAndStroke('#e8f4f8', 'black');
        
        // Center text vertically and horizontally with black color
        const cellHeight = doc.currentLineHeight();
        const verticalPadding = (rowHeight - cellHeight) / 2;
        
        doc.fillColor('black')  // Ensure text color is black
           .text(header, 
                50 + (i * columnWidth), 
                tableTop + verticalPadding, 
                {
                    width: columnWidth,
                    align: 'center',
                    lineBreak: false
                });
    });

    // Draw rows
    rows.forEach((row, rowIndex) => {
        const y = tableTop + ((rowIndex + 1) * rowHeight);
        
        // Add light gray background for the annualized difference row
        if (row[0] === '（年換算差）') {
            doc.fillColor('#f5f5f5');
            doc.rect(50, y, columnWidth * 4, rowHeight).fill();
        }
        
        row.forEach((cell, cellIndex) => {
            // Draw cell border
            doc.rect(50 + (cellIndex * columnWidth), y, columnWidth, rowHeight)
               .stroke();
            
            // Add percentage sign for relevant metrics
            let displayValue = cell.toString();
            if (['初回受胎率', '受胎率'].includes(row[0]) && cellIndex > 0) {
                displayValue += '%';
            }
            
            // Center text vertically and horizontally with black color
            const cellHeight = doc.currentLineHeight();
            const verticalPadding = (rowHeight - cellHeight) / 2;
            
            doc.fillColor('black')  // Ensure text color is black
               .text(displayValue, 
                    50 + (cellIndex * columnWidth), 
                    y + verticalPadding, 
                    {
                        width: columnWidth,
                        align: 'center',
                        lineBreak: false
                    });
        });
        doc.x = doc.page.margins.left; // Reset horizontal position to left margin
    });
};

// Helper function to draw graphs
const drawGraph = (doc, options) => {
    const { title, data, yMax, yStep, startY } = options;
    const graphWidth = 450;
    const graphHeight = 250;
    const marginLeft = 70;
    const marginBottom = 30;
    const totalHeight = graphHeight + marginBottom + 50; // Total height needed including title and margins

    // Check if we need a new page
    if (startY + totalHeight > doc.page.height - doc.page.margins.bottom) {
        doc.addPage();
        options.startY = doc.page.margins.top;
        return drawGraph(doc, options); // Recursively call with new startY
    }

    // Draw title
    doc.fontSize(12)
       .font('JapaneseBold')
       .text(title, marginLeft, startY, { 
           width: graphWidth,
           align: 'center',
           underline: true
       });

    const graphStartY = startY + 30;

    // Draw grid lines
    doc.strokeColor('#cccccc');
    // Horizontal grid lines
    for (let i = 0; i <= yMax; i += yStep) {
        const y = graphStartY + graphHeight - (i * graphHeight / yMax);
        doc.moveTo(marginLeft, y)
           .lineTo(marginLeft + graphWidth, y)
           .dash(1, { space: 4 })
           .stroke();
    }
    // Vertical grid lines
    const monthSpacing = graphWidth / (data.length - 1);
    for (let i = 0; i < data.length; i++) {
        const x = marginLeft + (i * monthSpacing);
        doc.moveTo(x, graphStartY)
           .lineTo(x, graphStartY + graphHeight)
           .dash(1, { space: 4 })
           .stroke();
    }
    doc.undash();

    // Draw axes
    doc.strokeColor('black')
       .lineWidth(1)
       .moveTo(marginLeft, graphStartY)
       .lineTo(marginLeft, graphStartY + graphHeight)
       .stroke()
       .moveTo(marginLeft, graphStartY + graphHeight)
       .lineTo(marginLeft + graphWidth, graphStartY + graphHeight)
       .stroke();

    // Draw y-axis labels
    doc.fontSize(8);
    for (let i = 0; i <= yMax; i += yStep) {
        const y = graphStartY + graphHeight - (i * graphHeight / yMax);
        doc.text(i.toString(), marginLeft - 25, y - 4, {
            width: 20,
            align: 'right'
        });
    }

    // Plot data points and lines
    doc.strokeColor('#0000FF')  // Blue color for the line
       .lineWidth(1);

    // First pass: draw the line
    data.forEach((point, index) => {
        const x = marginLeft + (index * monthSpacing);
        const y = graphStartY + graphHeight - (point.value * graphHeight / yMax);

        if (index === 0) {
            doc.moveTo(x, y);
        } else {
            doc.lineTo(x, y);
        }
    });
    doc.stroke();

    // Second pass: draw the points
    data.forEach((point, index) => {
        const x = marginLeft + (index * monthSpacing);
        const y = graphStartY + graphHeight - (point.value * graphHeight / yMax);

        // Draw diamond shape point
        doc.save()
           .fillColor('#0000FF')
           .moveTo(x, y - 4)     // Top point
           .lineTo(x + 4, y)     // Right point
           .lineTo(x, y + 4)     // Bottom point
           .lineTo(x - 4, y)     // Left point
           .closePath()
           .fill()
           .restore();

        // Add date label
        if (index % 2 === 0) {  // Show every other date to prevent overcrowding
            doc.fontSize(6)
               .fillColor('black')
               .text(point.date.toLocaleDateString('ja-JP', { 
                   year: '2-digit',
                   month: '2-digit'
               }).replace('/', '.'),
               x - 15,
               graphStartY + graphHeight + 5,
               { width: 30, align: 'center' });
        }
    });

    // Return the new Y position
    return graphStartY + graphHeight + marginBottom;
};

// Initialize metrics object with default values
const initializeMetrics = () => ({
    count: 0,
    jmr: 0,
    daysToFirstAI: 0,
    deliveryInterval: 0,
    daysOpen: 0,
    aiCount: 0,
    firstAIConceptionRate: 0,
    conceptionRate: 0,
    averageParity: 0
});

// Update metrics based on delivery data
const updateMetrics = (metrics, delivery, date) => {
    // Update basic counts
    metrics.count++;
    
    // Calculate days to first AI - Updated logic
    if (delivery.lastDeliveryDate?.length > 0 && delivery.inseminationDates?.length > 0) {
        const lastDeliveryDate = new Date(delivery.lastDeliveryDate[delivery.lastDeliveryDate.length - 1]);
        
        // Find the first AI date that comes after the last delivery
        const firstAIAfterDelivery = delivery.inseminationDates.find(aiDate => 
            new Date(aiDate) > lastDeliveryDate
        );

        if (firstAIAfterDelivery) {
            const daysToFirstAI = Math.floor(
                (new Date(firstAIAfterDelivery) - lastDeliveryDate) / (1000 * 60 * 60 * 24)
            );
            
            // Only count if the days are within a reasonable range (e.g., 0-200 days)
            if (daysToFirstAI > 0 && daysToFirstAI <= 200) {
                metrics.daysToFirstAI += daysToFirstAI;
            }
        }
    }

    // Calculate delivery interval
    if (delivery.lastDeliveryDate?.length >= 2) {
        const lastTwo = delivery.lastDeliveryDate.slice(-2);
        const interval = Math.floor((new Date(lastTwo[1]) - new Date(lastTwo[0])) / (1000 * 60 * 60 * 24));
        if (interval > 0) {
            metrics.deliveryInterval += interval;
        }
    }

    // Update AI and conception metrics
    if (delivery.inseminationDates) {
        metrics.aiCount += delivery.inseminationDates.length;
        if (delivery.pregnancyStatus === '+') {
            metrics.conceptionRate++;
            if (delivery.aiCountToConception === 1) {
                metrics.firstAIConceptionRate++;
            }
        }
    }

    // Update days open
    if (delivery.daysToConception > 0) {
        metrics.daysOpen += delivery.daysToConception;
    }

    // Update parity
    metrics.averageParity += delivery.lastDeliveryDate?.length || 0;
};

// Calculate averages for metrics
const calculateAverages = (data) => {
    if (data.count === 0) return initializeMetrics();

    const averages = {
        count: data.count,
        daysToFirstAI: Math.round(data.metrics.daysToFirstAI / data.count) || 0,
        deliveryInterval: Math.round(data.metrics.deliveryInterval / data.count) || 0,
        daysOpen: Math.round(data.metrics.daysOpen / data.count) || 0,
        aiCount: Number((data.metrics.aiCount / data.count).toFixed(1)) || 0,
        firstAIConceptionRate: Number(((data.metrics.firstAIConceptionRate / data.count) * 100).toFixed(1)) || 0,
        conceptionRate: Number(((data.metrics.conceptionRate / data.count) * 100).toFixed(1)) || 0,
        averageParity: Number((data.metrics.averageParity / data.count).toFixed(1)) || 0
    };

    // Calculate annualized difference
    averages.annualizedDiff = Math.round((averages.daysOpen / 365) * 100);

    // Calculate JMR based on the metrics
    averages.jmr = (
        (100 - averages.daysToFirstAI) * 0.3 + 
        (100 - averages.daysOpen) * 0.3 + 
        averages.firstAIConceptionRate * 0.2 + 
        averages.conceptionRate * 0.2
    ) / 10;

    return averages;
};

// Calculate total metrics by combining experienced and inexperienced
const calculateTotalMetrics = (experienced, inexperienced) => {
    const totalCount = experienced.count + inexperienced.count;
    if (totalCount === 0) return initializeMetrics();

    return {
        count: totalCount,
        jmr: (experienced.metrics.jmr + inexperienced.metrics.jmr) / totalCount,
        daysToFirstAI: Math.round((experienced.metrics.daysToFirstAI + inexperienced.metrics.daysToFirstAI) / totalCount),
        deliveryInterval: Math.round((experienced.metrics.deliveryInterval + inexperienced.metrics.deliveryInterval) / totalCount),
        daysOpen: Math.round((experienced.metrics.daysOpen + inexperienced.metrics.daysOpen) / totalCount),
        aiCount: Number(((experienced.metrics.aiCount + inexperienced.metrics.aiCount) / totalCount).toFixed(1)),
        firstAIConceptionRate: Number((((experienced.metrics.firstAIConceptionRate + inexperienced.metrics.firstAIConceptionRate) / totalCount) * 100).toFixed(1)),
        conceptionRate: Number((((experienced.metrics.conceptionRate + inexperienced.metrics.conceptionRate) / totalCount) * 100).toFixed(1)),
        averageParity: Number(((experienced.metrics.averageParity + inexperienced.metrics.averageParity) / totalCount).toFixed(1))
    };
};

// Calculate monthly data for graphs
const calculateMonthlyData = (deliveryData, endDate, months) => {
    const monthlyData = [];
    for (let i = 0; i < months; i++) {
        const date = new Date(endDate);
        date.setMonth(date.getMonth() - i);
        const metrics = calculateMonthlyJMR(deliveryData, date);
        monthlyData.unshift({
            date,
            jmr: metrics.jmr || 0,
            daysToFirstAI: metrics.daysToFirstAI || 0,
            deliveryInterval: metrics.deliveryInterval || 0,
            aiCount: parseFloat(metrics.aiCount) || 0,
            daysOpen: metrics.daysOpen || 0,
            conceptionRate: parseFloat(metrics.conceptionRate) || 0,
            firstAIConceptionRate: parseFloat(metrics.firstAIConceptionRate) || 0
        });
    }
    return monthlyData;
};






module.exports = {
    generateCattleReports,
    generateCattleList,
    generateDeliveryDistribution,
    generateJMRGraph,
};