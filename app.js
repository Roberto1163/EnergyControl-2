// Sistema EnergyControl - COMPLETO E FUNCIONAL
class EnergyControl {
    constructor() {
        this.devices = [];
        this.isMonitoring = false;
        this.monitoringInterval = null;
        this.accumulationInterval = null;
        this.updateCountdown = 15;
        this.countdownInterval = null;
        this.totalAccumulated = 0;
        this.deviceCharts = {};
        this.currentDetailDeviceId = null;
        this.totalEnergyToday = 0;
        
        this.initSampleDevices();
    }
    
    initSampleDevices() {
        const now = new Date();
        
        this.devices = [
            {
                id: "PAC4200-001",
                name: "Sala de Máquinas Principal",
                location: "Prédio A - Térreo",
                description: "Medidor principal da sala de máquinas com sistemas HVAC",
                color: "card-1",
                maxPower: 75,
                currentPower: 28.5,
                accumulated30min: 14.25,
                todayConsumption: 228.0,
                status: "active",
                history: [],
                lastUpdate: now,
                partialAccumulation: 3.8,
                consumptionPattern: "stable",
                baseLoad: 25,
                variationFactor: 0.2
            },
            {
                id: "PAC4200-002",
                name: "Linha de Produção 1",
                location: "Galpão B - Setor 3",
                description: "Monitoramento da linha de produção automotiva",
                color: "card-2",
                maxPower: 120,
                currentPower: 68.3,
                accumulated30min: 34.15,
                todayConsumption: 546.4,
                status: "active",
                history: [],
                lastUpdate: now,
                partialAccumulation: 8.5,
                consumptionPattern: "variable",
                baseLoad: 50,
                variationFactor: 0.4
            },
            {
                id: "PAC4200-003",
                name: "Sistema de Iluminação",
                location: "Área Administrativa",
                description: "Consumo total do sistema de iluminação LED",
                color: "card-3",
                maxPower: 45,
                currentPower: 12.8,
                accumulated30min: 6.4,
                todayConsumption: 102.4,
                status: "active",
                history: [],
                lastUpdate: now,
                partialAccumulation: 1.6,
                consumptionPattern: "peak",
                baseLoad: 10,
                variationFactor: 0.3
            },
            {
                id: "PAC4200-004",
                name: "Data Center",
                location: "Prédio C - 2º Andar",
                description: "Monitoramento do data center e servidores",
                color: "card-4",
                maxPower: 95,
                currentPower: 42.7,
                accumulated30min: 21.35,
                todayConsumption: 341.6,
                status: "active",
                history: [],
                lastUpdate: now,
                partialAccumulation: 5.3,
                consumptionPattern: "stable",
                baseLoad: 40,
                variationFactor: 0.15
            }
        ];
        
        // Adicionar histórico
        this.devices.forEach(device => {
            for (let i = 0; i < 8; i++) {
                const pastTime = new Date(now.getTime() - (i + 1) * 30 * 60000);
                
                let energyValue;
                switch(device.consumptionPattern) {
                    case "variable":
                        energyValue = device.baseLoad * 0.6 + Math.random() * device.baseLoad * 0.8;
                        break;
                    case "peak":
                        energyValue = device.baseLoad * 0.4 + Math.random() * device.baseLoad * 1.2;
                        break;
                    default:
                        energyValue = device.baseLoad * 0.5 + Math.random() * device.baseLoad * 0.3;
                }
                
                device.history.unshift({
                    timestamp: pastTime,
                    energy: energyValue,
                    periodStart: new Date(pastTime.getTime() - 30 * 60000),
                    periodEnd: pastTime
                });
            }
            
            device.history.sort((a, b) => b.timestamp - a.timestamp);
        });
        
        this.updateTotalAccumulated();
        this.calculateTotalEnergyToday();
    }
    
    // Métodos atualizados para incluir o header
    updateHeaderStats() {
        const totalCurrent = this.devices.reduce((total, device) => {
            return total + (device.status === 'active' ? device.currentPower : 0);
        }, 0);
        
        document.getElementById('header-total-devices').textContent = this.devices.length;
        document.getElementById('header-total-consumption').textContent = `${totalCurrent.toFixed(1)} kW`;
        
        // Calcular uptime (dispositivos ativos / total)
        const activeCount = this.devices.filter(d => d.status === 'active').length;
        const uptime = this.devices.length > 0 ? (activeCount / this.devices.length * 100) : 100;
        document.getElementById('header-uptime').textContent = `${uptime.toFixed(0)}%`;
        
        // Atualizar energia hoje no top-bar
        document.getElementById('energy-today').textContent = `${this.totalEnergyToday.toFixed(0)} kWh`;
    }
    
    calculateTotalEnergyToday() {
        this.totalEnergyToday = this.devices.reduce((total, device) => {
            return total + device.todayConsumption;
        }, 0);
    }
    
    // Adicionar novo dispositivo
    addDevice(deviceData) {
        const newDevice = {
            id: deviceData.id,
            name: deviceData.name,
            location: deviceData.location,
            description: deviceData.description || "Sem descrição",
            color: deviceData.color || "card-1",
            maxPower: parseFloat(deviceData.maxPower) || 50,
            currentPower: 0,
            accumulated30min: 0,
            todayConsumption: 0,
            status: "active",
            history: [],
            lastUpdate: null,
            partialAccumulation: 0,
            consumptionPattern: "stable",
            baseLoad: parseFloat(deviceData.maxPower) * 0.3,
            variationFactor: 0.3
        };
        
        this.devices.push(newDevice);
        this.updateUI();
        
        // Se o monitoramento está ativo, começar a monitorar o novo dispositivo
        if (this.isMonitoring) {
            this.updateDeviceData(newDevice.id);
        }
        
        return newDevice;
    }
    
    // Simular atualização de dispositivo
    updateDeviceData(deviceId) {
        const device = this.devices.find(d => d.id === deviceId);
        if (!device) return;
        
        // Se dispositivo está inativo, não atualizar
        if (device.status === "inactive") return;
        
        // Simular consumo baseado no padrão
        let simulatedPower;
        const now = new Date();
        const seconds = now.getSeconds();
        
        switch(device.consumptionPattern) {
            case "variable":
                const cycle = Math.sin(now.getMinutes() * 0.1 + seconds * 0.01);
                simulatedPower = device.baseLoad + (cycle * device.baseLoad * device.variationFactor);
                simulatedPower += (Math.random() - 0.5) * device.baseLoad * 0.2;
                break;
                
            case "peak":
                const isPeak = now.getMinutes() % 5 === 0 && seconds < 30;
                simulatedPower = isPeak ? 
                    device.baseLoad * 1.8 : 
                    device.baseLoad * 0.6;
                simulatedPower += (Math.random() - 0.5) * device.baseLoad * 0.1;
                break;
                
            default:
                simulatedPower = device.baseLoad;
                simulatedPower += (Math.random() - 0.5) * device.baseLoad * 0.15;
        }
        
        // Limitar valores
        simulatedPower = Math.max(0.1, simulatedPower);
        simulatedPower = Math.min(simulatedPower, device.maxPower);
        
        // Atualizar dispositivo
        device.currentPower = simulatedPower;
        device.status = "active";
        device.lastUpdate = now;
        
        // Atualizar acumulação parcial (15 segundos em horas)
        const hoursIn15Sec = 15 / 3600;
        device.partialAccumulation += device.currentPower * hoursIn15Sec;
        device.todayConsumption += device.currentPower * hoursIn15Sec;
        
        // Atualizar interface
        this.updateDeviceCard(deviceId);
        this.updateTotalConsumption();
        this.updateStatsSummary();
        this.updateHeaderStats();
    }
    
    // Adicionar acumulação de 30 minutos
    addAccumulation(deviceId) {
        const device = this.devices.find(d => d.id === deviceId);
        if (!device) return;
        
        const now = new Date();
        const accumulation = {
            timestamp: now,
            energy: device.partialAccumulation,
            periodStart: new Date(now.getTime() - 30 * 60000),
            periodEnd: now
        };
        
        device.history.unshift(accumulation);
        device.accumulated30min = device.partialAccumulation;
        
        // Limitar histórico
        if (device.history.length > 20) {
            device.history = device.history.slice(0, 20);
        }
        
        // Resetar acumulação parcial
        device.partialAccumulation = 0;
        
        // Atualizar total acumulado
        this.updateTotalAccumulated();
        
        // Atualizar interface
        this.updateDeviceCard(deviceId);
        this.updateStatsSummary();
        this.updateHeaderStats();
    }
    
    // Atualizar consumo total acumulado
    updateTotalAccumulated() {
        this.totalAccumulated = this.devices.reduce((total, device) => {
            return total + device.accumulated30min;
        }, 0);
        
        document.getElementById('total-accumulated').textContent = 
            `${this.totalAccumulated.toFixed(2)} kWh`;
        document.getElementById('total-timestamp').textContent = 
            new Date().toLocaleTimeString('pt-BR', { 
                hour: '2-digit', 
                minute: '2-digit',
                second: '2-digit'
            });
    }
    
    // Iniciar monitoramento
    startMonitoringAll() {
        if (this.isMonitoring) return;
        
        this.isMonitoring = true;
        
        // Atualizar todos os dispositivos ativos
        this.devices.forEach(device => {
            if (device.status !== "inactive") {
                this.updateDeviceData(device.id);
            }
        });
        
        // Configurar intervalo de atualização
        this.monitoringInterval = setInterval(() => {
            this.devices.forEach(device => {
                if (device.status !== "inactive") {
                    this.updateDeviceData(device.id);
                }
            });
        }, 15000);
        
        // Configurar acumulação
        this.accumulationInterval = setInterval(() => {
            this.devices.forEach(device => {
                if (device.status === "active") {
                    this.addAccumulation(device.id);
                }
            });
        }, 30 * 60 * 1000);
        
        // Iniciar contador
        this.startUpdateCountdown();
        
        // Atualizar botões
        document.getElementById('start-all-btn').disabled = true;
        document.getElementById('stop-all-btn').disabled = false;
        document.getElementById('update-frequency').textContent = "15s";
    }
    
    // Iniciar contador regressivo
    startUpdateCountdown() {
        clearInterval(this.countdownInterval);
        this.updateCountdown = 15;
        
        this.countdownInterval = setInterval(() => {
            this.updateCountdown--;
            if (this.updateCountdown <= 0) {
                this.updateCountdown = 15;
            }
            document.getElementById('update-frequency').textContent = `${this.updateCountdown}s`;
        }, 1000);
    }
    
    // Parar monitoramento
    stopMonitoringAll() {
        if (!this.isMonitoring) return;
        
        this.isMonitoring = false;
        
        clearInterval(this.monitoringInterval);
        clearInterval(this.accumulationInterval);
        clearInterval(this.countdownInterval);
        
        document.getElementById('start-all-btn').disabled = false;
        document.getElementById('stop-all-btn').disabled = true;
        document.getElementById('update-frequency').textContent = "Pausado";
    }
    
    // Atualizar toda a UI
    updateUI() {
        this.updateDevicesGrid();
        this.updateTotalConsumption();
        this.updateTotalAccumulated();
        this.updateStatsSummary();
        this.updateHeaderStats();
    }
    
    // Atualizar grid de dispositivos
    updateDevicesGrid() {
        const container = document.getElementById('devices-container');
        container.innerHTML = '';
        
        this.devices.forEach((device, index) => {
            const card = this.createDeviceCard(device, index);
            container.appendChild(card);
        });
        
        if (this.devices.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                    <i class="fas fa-charging-station" style="font-size: 3rem; color: var(--gray); margin-bottom: 20px;"></i>
                    <h3 style="color: var(--gray); margin-bottom: 10px;">Nenhum dispositivo cadastrado</h3>
                    <p>Clique em "Adicionar PAC" para cadastrar seu primeiro dispositivo</p>
                </div>
            `;
        }
    }
    
    // Criar card de dispositivo
    createDeviceCard(device, index) {
        const card = document.createElement('div');
        card.className = 'device-card';
        card.setAttribute('data-device-id', device.id);
        
        // Cor baseada no índice
        const colorIndex = (index % 6) + 1;
        card.style.borderLeftColor = `var(--card-${colorIndex})`;
        
        card.innerHTML = `
            <div class="device-header">
                <div class="device-info">
                    <h3><i class="fas fa-bolt"></i> ${device.name}</h3>
                    <div class="device-id">${device.id} | ${device.location}</div>
                </div>
                <div class="device-status ${device.status === 'active' ? 'status-active' : 
                                            device.status === 'error' ? 'status-error' : 'status-inactive'}">
                    ${device.status === 'active' ? 'ATIVO' : 
                     device.status === 'error' ? 'ERRO' : 'INATIVO'}
                </div>
            </div>
            <div class="device-body">
                <div class="timestamp" style="text-align: center; font-size: 0.9rem; color: var(--gray);">
                    ${device.lastUpdate ? device.lastUpdate.toLocaleTimeString('pt-BR', { 
                        hour: '2-digit', 
                        minute: '2-digit',
                        second: '2-digit'
                    }) : '--:--:--'}
                </div>
                <div class="device-value">
                    ${device.currentPower.toFixed(2)} <span class="device-unit">kW</span>
                </div>
                <div class="device-details">
                    <div class="detail-item">
                        <div class="detail-value">${device.accumulated30min.toFixed(2)}</div>
                        <div class="detail-label">30min (kWh)</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-value">${device.todayConsumption.toFixed(2)}</div>
                        <div class="detail-label">Hoje (kWh)</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-value">${device.maxPower}</div>
                        <div class="detail-label">Máx (kW)</div>
                    </div>
                </div>
            </div>
        `;
        
        // Adicionar evento de clique
        card.addEventListener('click', () => {
            this.showDeviceDetails(device.id);
        });
        
        return card;
    }
    
    // Atualizar sumário
    updateStatsSummary() {
        const activeDevices = this.devices.filter(d => d.status === 'active').length;
        const totalCurrent = this.devices.reduce((total, device) => {
            return total + (device.status === 'active' ? device.currentPower : 0);
        }, 0);
        
        document.getElementById('total-devices').textContent = this.devices.length;
        document.getElementById('active-devices').textContent = activeDevices;
        document.getElementById('total-consumption-summary').textContent = `${totalCurrent.toFixed(2)} kW`;
        
        // Atualizar breakdown
        const breakdownContainer = document.getElementById('consumption-breakdown');
        breakdownContainer.innerHTML = '';
        
        this.devices.forEach(device => {
            const percentage = this.totalAccumulated > 0 ? 
                (device.accumulated30min / this.totalAccumulated * 100).toFixed(1) : 0;
            
            const breakdownItem = document.createElement('div');
            breakdownItem.className = 'breakdown-item';
            breakdownItem.innerHTML = `
                <div class="breakdown-name">${device.name}</div>
                <div class="breakdown-value">${device.accumulated30min.toFixed(2)} kWh</div>
                <div style="font-size: 0.8rem; color: var(--gray); margin-top: 5px;">
                    ${percentage}% do total | ${device.currentPower.toFixed(1)} kW atual
                </div>
            `;
            breakdownContainer.appendChild(breakdownItem);
        });
    }
    
    // Atualizar consumo total
    updateTotalConsumption() {
        const totalCurrent = this.devices.reduce((total, device) => {
            return total + (device.status === 'active' ? device.currentPower : 0);
        }, 0);
        
        document.getElementById('total-consumption-summary').textContent = 
            `${totalCurrent.toFixed(2)} kW`;
    }
    
    // Mostrar detalhes do dispositivo
    showDeviceDetails(deviceId) {
        const device = this.devices.find(d => d.id === deviceId);
        if (!device) return;
        
        this.currentDetailDeviceId = deviceId;
        
        // Criar conteúdo do modal de detalhes
        const modalBody = document.querySelector('#device-detail-modal .device-detail-body');
        modalBody.innerHTML = `
            <div class="device-detail-grid">
                <div>
                    <h3><i class="fas fa-info-circle"></i> Informações do Dispositivo</h3>
                    <div style="margin-top: 20px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #eee;">
                            <span>ID:</span>
                            <strong>${device.id}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #eee;">
                            <span>Localização:</span>
                            <strong>${device.location}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #eee;">
                            <span>Status:</span>
                            <span class="device-status ${device.status === 'active' ? 'status-active' : 
                                                      device.status === 'error' ? 'status-error' : 'status-inactive'}">
                                ${device.status === 'active' ? 'ATIVO' : 
                                 device.status === 'error' ? 'ERRO' : 'INATIVO'}
                            </span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #eee;">
                            <span>Potência Máxima:</span>
                            <strong>${device.maxPower} kW</strong>
                        </div>
                        <div style="margin-top: 20px;">
                            <p>${device.description}</p>
                        </div>
                    </div>
                </div>
                
                <div>
                    <h3><i class="fas fa-chart-line"></i> Consumo Atual</h3>
                    <div class="device-value" style="margin: 30px 0; font-size: 3rem;">
                        ${device.currentPower.toFixed(2)} <span class="device-unit">kW</span>
                    </div>
                    <div style="text-align: center; color: var(--gray);">
                        ${device.lastUpdate ? device.lastUpdate.toLocaleTimeString('pt-BR', { 
                            hour: '2-digit', 
                            minute: '2-digit',
                            second: '2-digit'
                        }) : '--:--:--'}
                    </div>
                    
                    <div style="margin-top: 30px;">
                        <div style="display: flex; justify-content: space-between;">
                            <div class="detail-item">
                                <div class="detail-value">${device.todayConsumption.toFixed(2)}</div>
                                <div class="detail-label">Hoje (kWh)</div>
                            </div>
                            <div class="detail-item">
                                <div class="detail-value">${device.accumulated30min.toFixed(2)}</div>
                                <div class="detail-label">30min (kWh)</div>
                            </div>
                            <div class="detail-item">
                                <div class="detail-value">${device.baseLoad.toFixed(2)}</div>
                                <div class="detail-label">Carga Base (kW)</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div style="margin-top: 40px;">
                <h3><i class="fas fa-history"></i> Últimas Acumulações</h3>
                <table class="history-table">
                    <thead>
                        <tr>
                            <th>Período</th>
                            <th>Energia Acumulada</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${device.history.slice(0, 5).map(record => `
                            <tr>
                                <td>
                                    ${record.periodStart.toLocaleTimeString('pt-BR', { 
                                        hour: '2-digit', 
                                        minute: '2-digit'
                                    })} - 
                                    ${record.periodEnd.toLocaleTimeString('pt-BR', { 
                                        hour: '2-digit', 
                                        minute: '2-digit'
                                    })}
                                </td>
                                <td><strong>${record.energy.toFixed(2)} kWh</strong></td>
                                <td><span class="device-status status-active">REGISTRADO</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        
        document.getElementById('device-detail-modal').style.display = 'flex';
    }
    
    // Atualizar card do dispositivo
    updateDeviceCard(deviceId) {
        const device = this.devices.find(d => d.id === deviceId);
        if (!device) return;
        
        const card = document.querySelector(`[data-device-id="${deviceId}"]`);
        if (!card) return;
        
        const currentPowerElement = card.querySelector('.device-value');
        const statusElement = card.querySelector('.device-status');
        const accumulatedElement = card.querySelector('.detail-item:nth-child(1) .detail-value');
        const todayElement = card.querySelector('.detail-item:nth-child(2) .detail-value');
        const timestampElement = card.querySelector('.timestamp');
        
        if (currentPowerElement) {
            currentPowerElement.innerHTML = `
                ${device.currentPower.toFixed(2)} <span class="device-unit">kW</span>
            `;
        }
        
        if (statusElement) {
            statusElement.textContent = device.status === "active" ? "ATIVO" : 
                                      device.status === "error" ? "ERRO" : "INATIVO";
            statusElement.className = "device-status " + 
                (device.status === "active" ? "status-active" : 
                 device.status === "error" ? "status-error" : "status-inactive");
        }
        
        if (accumulatedElement) {
            accumulatedElement.textContent = device.accumulated30min.toFixed(2);
        }
        
        if (todayElement) {
            todayElement.textContent = device.todayConsumption.toFixed(2);
        }
        
        if (timestampElement) {
            timestampElement.textContent = device.lastUpdate ? 
                device.lastUpdate.toLocaleTimeString('pt-BR', { 
                    hour: '2-digit', 
                    minute: '2-digit',
                    second: '2-digit'
                }) : '--:--:--';
        }
    }
}

// Inicializar sistema
const energyControl = new EnergyControl();

// Configurar eventos
document.addEventListener('DOMContentLoaded', function() {
    // Atualizar UI inicial
    energyControl.updateUI();
    
    // Botão Adicionar PAC - ABRIR MODAL
    document.getElementById('add-device-btn').addEventListener('click', function() {
        console.log('Botão Adicionar PAC clicado!');
        const modal = document.getElementById('add-device-modal');
        if (modal) {
            modal.style.display = 'flex';
            // Sugerir ID automático
            const nextId = energyControl.devices.length + 1;
            document.getElementById('device-id').value = `PAC4200-${String(nextId).padStart(3, '0')}`;
        }
    });
    
    // Botão Fechar Modal (X)
    document.getElementById('close-modal-btn').addEventListener('click', function() {
        document.getElementById('add-device-modal').style.display = 'none';
    });
    
    // Botão Cancelar
    document.getElementById('cancel-btn').addEventListener('click', function() {
        document.getElementById('add-device-modal').style.display = 'none';
    });
    
    // Botão Salvar Dispositivo
    document.getElementById('save-device-btn').addEventListener('click', function(e) {
        e.preventDefault();
        
        // Coletar dados do formulário
        const deviceName = document.getElementById('device-name').value.trim();
        const deviceId = document.getElementById('device-id').value.trim();
        const deviceLocation = document.getElementById('device-location').value.trim();
        const deviceDescription = document.getElementById('device-description').value.trim();
        const deviceColor = document.getElementById('device-color').value;
        const deviceMaxPower = document.getElementById('device-max-power').value;
        
        // Validar dados
        if (!deviceName || !deviceId || !deviceLocation) {
            alert('Por favor, preencha todos os campos obrigatórios (Nome, ID e Localização)');
            return;
        }
        
        // Verificar se o ID já existe
        const existingDevice = energyControl.devices.find(d => d.id === deviceId);
        if (existingDevice) {
            alert('Já existe um dispositivo com este ID. Por favor, escolha outro.');
            return;
        }
        
        // Adicionar dispositivo
        energyControl.addDevice({
            name: deviceName,
            id: deviceId,
            location: deviceLocation,
            description: deviceDescription,
            color: deviceColor,
            maxPower: deviceMaxPower
        });
        
        // Fechar modal
        document.getElementById('add-device-modal').style.display = 'none';
        
        // Limpar formulário
        document.getElementById('device-form').reset();
        
        alert(`Dispositivo "${deviceName}" adicionado com sucesso!`);
    });
    
    // Botão Fechar Modal de Detalhes
    document.getElementById('close-detail-btn').addEventListener('click', function() {
        document.getElementById('device-detail-modal').style.display = 'none';
        energyControl.currentDetailDeviceId = null;
    });
    
    // Fechar modais ao clicar fora
    document.getElementById('add-device-modal').addEventListener('click', function(e) {
        if (e.target === this) {
            this.style.display = 'none';
        }
    });
    
    document.getElementById('device-detail-modal').addEventListener('click', function(e) {
        if (e.target === this) {
            this.style.display = 'none';
            energyControl.currentDetailDeviceId = null;
        }
    });
    
    // Botão Iniciar Todos
    document.getElementById('start-all-btn').addEventListener('click', function() {
        energyControl.startMonitoringAll();
    });
    
    // Botão Parar
    document.getElementById('stop-all-btn').addEventListener('click', function() {
        energyControl.stopMonitoringAll();
    });
    
    // Botão Limpar
    document.getElementById('clear-all-btn').addEventListener('click', function() {
        if (confirm("Tem certeza que deseja remover todos os dispositivos? Esta ação não pode ser desfeita.")) {
            energyControl.devices = [];
            energyControl.totalAccumulated = 0;
            energyControl.stopMonitoringAll();
            energyControl.updateUI();
        }
    });
    
    // Permitir submit do formulário com Enter
    document.getElementById('device-form').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            document.getElementById('save-device-btn').click();
        }
    });
    
    // Iniciar monitoramento automaticamente após 1 segundo
    setTimeout(() => {
        energyControl.startMonitoringAll();
    }, 1000);
    
    // Atalhos de teclado
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'a') {
            e.preventDefault();
            document.getElementById('add-device-btn').click();
        }
        if (e.key === 'Escape') {
            document.getElementById('add-device-modal').style.display = 'none';
            document.getElementById('device-detail-modal').style.display = 'none';
        }
    });
});
