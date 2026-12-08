import { createContext, useContext, useState } from "react";
import { machinesData } from "./machineData";

const MachineDataContext = createContext(null);

const MachinesContext = ({ children }) => {
  const [machines, setMachines] = useState(machinesData);
  const [machinesError, setMachinesError] = useState(null);
  const [machinesLoading] = useState(false);

  // Add a machine
  const addMachine = async (machineData) => {
    const newMachine = {
      ...Object.fromEntries(machineData.entries()),
      id: Number(machineData.get("id")),
    };

    setMachines((prev) => [...prev, newMachine]);
    return newMachine;
  };

  // Edit a machine
  const editMachine = async (id, updatedData) => {
    const updatedMachine = {
      ...Object.fromEntries(updatedData.entries()),
      id: Number(id),
    };

    setMachines((prev) =>
      prev.map((machine) =>
        machine.id === Number(id) ? { ...machine, ...updatedMachine } : machine,
      ),
    );

    return updatedMachine;
  };

  // Delete a machine
  const deleteMachine = async (id) => {
    setMachines((prev) => prev.filter((machine) => machine.id !== Number(id)));
  };

  return (
    <MachineDataContext.Provider
      value={{
        machines,
        setMachines,
        machinesError,
        machinesLoading,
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
