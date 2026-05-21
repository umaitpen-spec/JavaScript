class BankAccount {
    static bankName = "JavaScript National Bank";
    static atmNetwork = "OOP Secure Network";
    static dailyWithdrawalLimit = 25000;
    static supportNumber = "1800-ATM-OOPS";

    constructor(accountNumber, holderName, pin, balance) {
        this.accountNumber = accountNumber;
        this.holderName = holderName;
        this.pin = pin;
        this.balance = balance;
        this.totalWithdrawnToday = 0;
        this.accountType = "Savings Account";
    }

    static getStaticInfo() {
        return {
            bank: BankAccount.bankName,
            network: BankAccount.atmNetwork,
            dailyLimit: `₹${BankAccount.dailyWithdrawalLimit.toLocaleString("en-IN")}`,
            support: BankAccount.supportNumber
        };
    }

    verifyPin(enteredPin) {
        return String(enteredPin) === String(this.pin);
    }

    getMaskedAccountNumber() {
        return `XXXX XXXX ${this.accountNumber.slice(-4)}`;
    }

    getBalance() {
        return this.balance;
    }

    withdraw(amount, enteredPin) {
        if (!this.verifyPin(enteredPin)) {
            return {
                ok: false,
                message: "Incorrect PIN. Withdrawal blocked."
            };
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            return {
                ok: false,
                message: "Enter a valid withdrawal amount."
            };
        }

        if (amount % 100 !== 0) {
            return {
                ok: false,
                message: "Amount must be in multiples of ₹100."
            };
        }

        if (this.totalWithdrawnToday + amount > BankAccount.dailyWithdrawalLimit) {
            return {
                ok: false,
                message: `Daily withdrawal limit is ₹${BankAccount.dailyWithdrawalLimit.toLocaleString("en-IN")}.`
            };
        }

        if (amount > this.balance) {
            return {
                ok: false,
                message: "Insufficient balance for this withdrawal."
            };
        }

        this.balance -= amount;
        this.totalWithdrawnToday += amount;

        return {
            ok: true,
            message: `Please collect ₹${amount.toLocaleString("en-IN")}. Transaction successful.`
        };
    }
}

class PremiumAccount extends BankAccount {
    constructor(accountNumber, holderName, pin, balance, cashbackRate) {
        super(accountNumber, holderName, pin, balance);
        this.cashbackRate = cashbackRate;
        this.accountType = "Premium Account";
    }

    withdraw(amount, enteredPin) {
        const result = super.withdraw(amount, enteredPin);

        if (!result.ok) {
            return result;
        }

        const cashback = Math.round(amount * this.cashbackRate);
        this.balance += cashback;

        return {
            ok: true,
            message: `${result.message} Premium cashback added: ₹${cashback}.`
        };
    }
}

class ATM {
    static machineId = "ATM-BLR-2048";
    static location = "Bengaluru Demo Branch";
    static cashStatus = "Available";

    constructor(account) {
        this.account = account;
    }

    static getMachineInfo() {
        return {
            machine: ATM.machineId,
            location: ATM.location,
            cash: ATM.cashStatus,
            mode: "PIN verified withdrawals"
        };
    }

    requestWithdrawal(amount, pin) {
        return this.account.withdraw(amount, pin);
    }

    requestBalance(pin) {
        if (!this.account.verifyPin(pin)) {
            return {
                ok: false,
                message: "Incorrect PIN. Balance request denied."
            };
        }

        return {
            ok: true,
            message: `Your available balance is ₹${this.account.getBalance().toLocaleString("en-IN")}.`
        };
    }
}

const pinInput = document.getElementById("pinInput");
const amountInput = document.getElementById("amountInput");
const withdrawBtn = document.getElementById("withdrawBtn");
const balanceBtn = document.getElementById("balanceBtn");
const infoBtn = document.getElementById("infoBtn");
const resetBtn = document.getElementById("resetBtn");
const messagePanel = document.getElementById("messagePanel");
const message = document.getElementById("message");
const balance = document.getElementById("balance");
const accountHolder = document.getElementById("accountHolder");
const accountType = document.getElementById("accountType");
const bankName = document.getElementById("bankName");
const machineId = document.getElementById("machineId");
const staticInfo = document.getElementById("staticInfo");
const quickAmountButtons = document.querySelectorAll("[data-amount]");

let demoAccount;
let demoAtm;

function createDemoAtm() {
    demoAccount = new PremiumAccount("908877661234", "Uma Student", "1234", 78500, 0.01);
    demoAtm = new ATM(demoAccount);
}

function renderAccount() {
    bankName.textContent = BankAccount.bankName;
    machineId.textContent = ATM.machineId;
    accountHolder.textContent = demoAccount.holderName;
    accountType.textContent = `${demoAccount.accountType} · ${demoAccount.getMaskedAccountNumber()}`;
    balance.textContent = `₹${demoAccount.getBalance().toLocaleString("en-IN")}`;
}

function renderStaticInfo() {
    const info = {
        ...BankAccount.getStaticInfo(),
        ...ATM.getMachineInfo()
    };

    staticInfo.innerHTML = `
        <dl>
            <div>
                <dt>Bank</dt>
                <dd>${info.bank}</dd>
            </div>
            <div>
                <dt>Network</dt>
                <dd>${info.network}</dd>
            </div>
            <div>
                <dt>Daily Limit</dt>
                <dd>${info.dailyLimit}</dd>
            </div>
            <div>
                <dt>Support</dt>
                <dd>${info.support}</dd>
            </div>
            <div>
                <dt>Machine</dt>
                <dd>${info.machine}</dd>
            </div>
            <div>
                <dt>Location</dt>
                <dd>${info.location}</dd>
            </div>
            <div>
                <dt>Cash Status</dt>
                <dd>${info.cash}</dd>
            </div>
            <div>
                <dt>Security Mode</dt>
                <dd>${info.mode}</dd>
            </div>
        </dl>
    `;
}

function showMessage(text, type = "") {
    message.textContent = text;
    messagePanel.className = `message-panel ${type}`.trim();
}

withdrawBtn.addEventListener("click", () => {
    const pin = pinInput.value.trim();
    const amount = Number(amountInput.value);
    const result = demoAtm.requestWithdrawal(amount, pin);

    renderAccount();
    showMessage(result.message, result.ok ? "success" : "error");
});

balanceBtn.addEventListener("click", () => {
    const result = demoAtm.requestBalance(pinInput.value.trim());

    renderAccount();
    showMessage(result.message, result.ok ? "success" : "error");
});

infoBtn.addEventListener("click", () => {
    renderStaticInfo();
    showMessage("Static bank and ATM information displayed below.", "success");
});

resetBtn.addEventListener("click", () => {
    createDemoAtm();
    renderAccount();
    renderStaticInfo();
    pinInput.value = "";
    amountInput.value = "";
    showMessage("Demo reset. Use PIN 1234 to test secure withdrawal.");
});

quickAmountButtons.forEach((button) => {
    button.addEventListener("click", () => {
        amountInput.value = button.dataset.amount;
    });
});

createDemoAtm();
renderAccount();
renderStaticInfo();
showMessage("Demo ready. Use PIN 1234 to withdraw or check balance.");
