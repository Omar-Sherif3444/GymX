import { createContext, useContext, useState, useEffect } from "react";

import { machinesData } from "./machineData";

const MachineDataContext = createContext(null);

const MachinesContext = ({ children }) => {
  const [machines, setMachines] = useState(machinesData);
  const [machinesError, setMachinesError] = useState(null);
  const [machinesLoading, setMachinesLoading] = useState(false);

  const api = import.meta.env.VITE_API_URL;

  // GET ALL MACHINES
  const getAllMachines = () => {
    setMachinesLoading(true);
    setMachinesError(null);

    return fetch(`${api}/machines/data`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch machines");
        }

        return response.json();
      })
      .then((result) => {
        setMachines(result.data);
        return result.data;
      })
      .catch((error) => {
        setMachinesError(error.message);
        throw error;
      })
      .finally(() => {
        setMachinesLoading(false);
      });
  };

  // GET SINGLE MACHINE
  const getSingleMachines = (id) => {
    return fetch(`${api}/machines/data/${id}`).then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch machine");
      }

      return response.json();
    });
  };
  // ADD MACHINE
  const addMachine = (machineData) => {
    return fetch(`${api}/machines/add`, {
      method: "POST",
      body: machineData,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to add machine");
        }
        return response.json();
      })
      .then((result) => {
        setMachines((prev) => [...prev, result.data]);
        return result;
      });
  };

  // EDIT MACHINE
  const editMachine = (id, machineData) => {
    return fetch(`${api}/machines/edit/${id}`, {
      method: "PUT",
      body: machineData,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to update machine");
        }

        return response.json();
      })
      .then((result) => {
        setMachines((prev) =>
          prev.map((machine) => (machine.id === id ? result.data : machine)),
        );

        return result;
      });
  };

  // DELETE MACHINE
  const deleteMachine = (id) => {
    return fetch(`${api}/machines/delete/${id}`, {
      method: "DELETE",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to delete machine");
        }

        return response.json();
      })
      .then((result) => {
        setMachines((prev) => prev.filter((machine) => machine.id !== id));

        return result;
      });
  };

  // FETCH MACHINES WHEN CONTEXT MOUNTS
  useEffect(() => {
    getAllMachines().catch((error) => {
      console.log(error);
    });
  }, []);

  return (
    <MachineDataContext.Provider
      value={{
        machines,
        setMachines,
        machinesError,
        machinesLoading,
        getAllMachines,
        getSingleMachines,
        addMachine,
        editMachine,
        deleteMachine,
      }}
    >
      {children}
    </MachineDataContext.Provider>
  );
};

export const useMachinesData = () => useContext(MachineDataContext);

export default MachinesContext;
