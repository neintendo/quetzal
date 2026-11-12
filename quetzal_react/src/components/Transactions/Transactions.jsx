import styles from "../../styles/Transactions/Transactions.module.css";
import api from "../../api";
import { useState, useEffect, useSyncExternalStore } from "react";
import { GlobalRefresh } from "../Utilities/GlobalRefresh";
import TransactionsTable from "../Transactions/TransactionsTable";
import TransactionDetail from "./TransactionDetail";

const Transactions = () => {
  // Re-fetch data when GlobalRefresh.trigger is called elsewhere
  const globalRefresh = useSyncExternalStore(
    GlobalRefresh.subscribe,
    GlobalRefresh.getSnapshot,
  );

  const [transactionsData, setTransactionsData] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [account, setAccount] = useState("");
  const [category, setCategory] = useState("");
  const [currency, setCurrency] = useState("");
  const [transactionType, setTransactionType] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilterView, setShowFilterView] = useState(false);
  const [showMultiSelect, setShowMultiSelect] = useState(false);
  const [selectedTransactionsData, setSelectedTransactionsData] = useState([]);
  const [selectedTransactionsCount, setSelectedTransactionsCount] = useState(0);
  const isFilterActive =
    startDate || endDate || account || category || currency || transactionType;
  const [showTransactionDetailModal, setShowTransactionDetailModal] =
    useState(false);
  const [selectedTransactionID, setSelectedTransactionID] = useState("");
  const [selectedTransactionDatetime, setSelectedTransactionDatetime] =
    useState("");
  const [selectedTransactionDescription, setSelectedTransactionDescription] =
    useState("");
  const [selectedTransactionNotes, setSelectedTransactionNotes] = useState("");
  const [selectedTransactionAmount, setSelectedTransactionAmount] =
    useState("");
  const [selectedTransactionCategory, setSelectedTransactionCategory] =
    useState("");
  const [selectedTransactionAccount, setSelectedTransactionAccount] =
    useState("");
  const [selectedTransactionType, setSelectedTransactionType] = useState("");
  const [selectedLinkedTransaction, setSelectedLinkedTransaction] =
    useState("");
  const [selectedTransactionCurrency, setSelectedTransactionCurrency] =
    useState("");

  const fetchData = () => {
    Promise.all([
      api.get("transactions/", {
        params: {
          start_date: startDate,
          end_date: endDate,
          account: account,
          category: category,
          currency: currency,
          transaction_type: transactionType,
        },
      }),
    ])
      .then(([transactionsRes]) => {
        setTransactionsData(transactionsRes.data);
      })
      .catch((err) => alert(err));
  };

  useEffect(() => {
    fetchData();
  }, [
    globalRefresh,
    startDate,
    endDate,
    account,
    category,
    currency,
    transactionType,
  ]);

  const refresh = () => {
    fetchData();
  };

  const uniqueAccounts = [
    ...new Map(
      transactionsData.map((t) => [
        `${t.account}|${t.currency}`,
        { account: t.account, currency: t.currency },
      ]),
    ).values(),
  ].sort((a, b) => a.account.localeCompare(b.account));

  const uniqueCategories = [
    ...new Set(transactionsData.map((transaction) => transaction.category)),
  ].sort();

  const uniqueCurrencies = [
    ...new Set(transactionsData.map((transaction) => transaction.currency)),
  ].sort();

  const uniqueTypes = [
    ...new Set(
      transactionsData.map((transaction) => transaction.transaction_type),
    ),
  ].sort();

  const toggleFilterView = () => {
    setShowFilterView(!showFilterView);
  };

  const toggleMultiSelect = () => {
    setShowMultiSelect(!showMultiSelect);
  };

  const selectedTransactionsParent = (dataFromChild) => {
    setSelectedTransactionsData(dataFromChild);
    setSelectedTransactionsCount(dataFromChild.length);
  };

  const handleSelectionDelete = async () => {
    const confirmed = window.confirm(
      selectedTransactionsCount === 1
        ? `Delete 1 transaction? This action cannot be reversed!`
        : `Delete ${selectedTransactionsCount} transactions? This action cannot be reversed!`,
    );

    if (!confirmed) {
      return;
    } else {
      for (const id of new Set(selectedTransactionsData)) {
        try {
          await api.delete(`/transactions/${id}/`);
        } catch (err) {
          if (err.response?.status !== 404) throw err;
        }
      }
    }
    setShowMultiSelect(false);
    setSelectedTransactionsCount(0);
    setSelectedTransactionsData([]);
    refresh();
  };

  const handleRowClick = (
    idFromChild,
    datetimeFromChild,
    descriptionFromChild,
    notesFromChild,
    amountFromChild,
    categoryFromChild,
    accountFromChild,
    currencyFromChild,
    typeFromChild,
    linkTransactionFromChild,
  ) => {
    setSelectedTransactionID(idFromChild);
    setSelectedTransactionDatetime(datetimeFromChild);
    setSelectedTransactionDescription(descriptionFromChild);
    setSelectedTransactionNotes(notesFromChild);
    setSelectedTransactionAmount(amountFromChild);
    setSelectedTransactionCategory(categoryFromChild);
    setSelectedTransactionAccount(accountFromChild);
    setSelectedTransactionCurrency(currencyFromChild);
    setSelectedTransactionType(typeFromChild);
    setSelectedLinkedTransaction(linkTransactionFromChild);
    setShowTransactionDetailModal(true);
  };

  const handleTransactionUpdate = () => {
    setShowTransactionDetailModal(false);
    refresh();
  };

  const handleTransactionDelete = () => {
    setShowTransactionDetailModal(false);
    refresh();
  };

  return (
    <>
      {showTransactionDetailModal && (
        <TransactionDetail
          route={`/transactions/${selectedTransactionID}/`}
          onClose={() => setShowTransactionDetailModal(false)}
          onSuccess={handleTransactionUpdate}
          onTransactionDelete={handleTransactionDelete}
          readID={selectedTransactionID}
          readDatetime={selectedTransactionDatetime}
          readDescription={selectedTransactionDescription}
          readNotes={selectedTransactionNotes}
          readAmount={selectedTransactionAmount}
          readCategory={selectedTransactionCategory}
          readAccount={selectedTransactionAccount}
          readCurrency={selectedTransactionCurrency}
          readType={selectedTransactionType}
          readLinkedTransaction={selectedLinkedTransaction}
        />
      )}
      <div className={styles["transactions"]}>
        <div className={styles["transactions-table-container"]}>
          <div className={styles["transactions-table-header"]}>
            <div
              className={
                showMultiSelect
                  ? styles["transactions-multiselect-button-active"]
                  : styles["transactions-multiselect-button"]
              }
              onClick={toggleMultiSelect}
              title="Select multiple transactions"
            >
              {"▒"}
              {showFilterView && (
                <>
                  <br />▒<br />▒<br />▒<br />▒<br />▒
                </>
              )}
            </div>
            {selectedTransactionsCount > 0 ? (
              <div
                className={styles["transactions-multiselect-button-delete"]}
                onClick={handleSelectionDelete}
              >
                {`del ← ${selectedTransactionsCount}`}
              </div>
            ) : (
              ""
            )}
            <div
              className={
                showFilterView
                  ? styles["transactions-table-title-container-expanded"]
                  : isFilterActive
                    ? styles["transactions-table-title-container-active"]
                    : styles["transactions-table-title-container"]
              }
            >
              <div
                className={styles["transactions-table-title"]}
                onClick={toggleFilterView}
                title="Click to open filters"
              >
                Transactions
              </div>
              <div
                className={styles["transactions-table-filter-container"]}
                style={{ overflowX: "scroll" }}
              >
                <div
                  className={styles["transactions-table-textselect-container"]}
                >
                  <div className={styles["transactions-table-filters-filter"]}>
                    Date Range
                    {startDate || endDate ? (
                      <div
                        className={styles["filter-clear-button"]}
                        onClick={() => {
                          (setStartDate(""), setEndDate(""));
                        }}
                      >
                        X
                      </div>
                    ) : (
                      ""
                    )}
                  </div>
                  <div
                    className={
                      styles["transaction-table-start-end-date-container"]
                    }
                  >
                    <input
                      className={styles["transactions-table-filters-date"]}
                      type="date"
                      value={startDate}
                      onChange={(e) => {
                        setStartDate(e.target.value);
                      }}
                    ></input>
                    <div style={{ fontSize: 11 }}>to </div>
                    <input
                      className={styles["transactions-table-filters-date"]}
                      type="date"
                      value={endDate}
                      onChange={(e) => {
                        setEndDate(e.target.value);
                      }}
                    ></input>
                  </div>
                </div>
                <div
                  className={styles["transactions-table-textselect-container"]}
                >
                  <div className={styles["transactions-table-filters-filter"]}>
                    Account
                    {account ? (
                      <div
                        className={styles["filter-clear-button"]}
                        onClick={() => {
                          setAccount("");
                          setCurrency("");
                        }}
                      >
                        X
                      </div>
                    ) : (
                      ""
                    )}
                  </div>
                  <select
                    className={styles["transactions-table-filters-select"]}
                    type="text"
                    value={account}
                    onChange={(e) => {
                      {
                        const selectedAccount = uniqueAccounts.find(
                          (item) => item.account === e.target.value,
                        );
                        setAccount(e.target.value);
                        setCurrency(selectedAccount?.currency || "");
                      }
                    }}
                  >
                    <option value="">- Select Account -</option>
                    {uniqueAccounts.map(({ account }) => (
                      <option key={account} value={account}>
                        {account}
                      </option>
                    ))}
                  </select>
                </div>
                <div
                  className={styles["transactions-table-textselect-container"]}
                >
                  <div className={styles["transactions-table-filters-filter"]}>
                    Category
                    {category ? (
                      <div
                        className={styles["filter-clear-button"]}
                        onClick={() => {
                          setCategory("");
                        }}
                      >
                        X
                      </div>
                    ) : (
                      ""
                    )}
                  </div>
                  <select
                    className={styles["transactions-table-filters-select"]}
                    type="text"
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                    }}
                  >
                    <option value="">- Select Category -</option>
                    {uniqueCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div
                  className={styles["transactions-table-textselect-container"]}
                >
                  <div className={styles["transactions-table-filters-filter"]}>
                    Currency
                    {currency && !account ? (
                      <div
                        className={styles["filter-clear-button"]}
                        onClick={() => {
                          setCurrency("");
                        }}
                      >
                        X
                      </div>
                    ) : (
                      ""
                    )}
                  </div>
                  <select
                    className={styles["transactions-table-filters-select"]}
                    type="text"
                    value={currency}
                    onChange={(e) => {
                      setCurrency(e.target.value);
                    }}
                    disabled={account}
                  >
                    <option value="">- Select Currency -</option>
                    {uniqueCurrencies.map((currency) => (
                      <option key={currency} value={currency}>
                        {currency}
                      </option>
                    ))}
                  </select>
                </div>
                <div
                  className={styles["transactions-table-textselect-container"]}
                >
                  <div className={styles["transactions-table-filters-filter"]}>
                    Transaction Type
                    {transactionType ? (
                      <div
                        className={styles["filter-clear-button"]}
                        onClick={() => {
                          setTransactionType("");
                        }}
                      >
                        X
                      </div>
                    ) : (
                      ""
                    )}
                  </div>
                  <select
                    className={styles["transactions-table-filters-select"]}
                    type="text"
                    value={transactionType}
                    onChange={(e) => {
                      setTransactionType(e.target.value);
                    }}
                  >
                    <option value="">- Select Transaction Type -</option>
                    {uniqueTypes.map((transactionType) => (
                      <option
                        style={{ textTransform: "capitalize" }}
                        key={transactionType}
                        value={transactionType}
                      >
                        {transactionType.charAt(0).toUpperCase()}
                        {transactionType.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <input
              className={styles["table-header-input"]}
              placeholder={"Search Transaction"}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className={styles["sub-table-container"]}>
            <TransactionsTable
              transactionsData={transactionsData}
              searchTerm={searchTerm}
              onRowClick={handleRowClick}
              multiSelect={showMultiSelect}
              selectedTransactionsChild={selectedTransactionsParent}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default Transactions;
