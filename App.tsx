
import React, { useState } from 'react';
import { Client, Program, Partner } from './types';
import { MOCK_CLIENTS, MOCK_PROGRAMS, MOCK_PARTNERS } from './constants';
import ClientEditor from './components/ClientEditor';
import StartPage from './components/StartPage';
import NoteGenerator from './components/NoteGenerator';
import AssessmentGenerator from './components/AssessmentGenerator';

type View = 'start' | 'generator' | 'assessment';

const App: React.FC = () => {
  const [partners, setPartners] = useState<Partner[]>(MOCK_PARTNERS);
  const [programs, setPrograms] = useState<Program[]>(MOCK_PROGRAMS);
  const [roster, setRoster] = useState<Client[]>(MOCK_CLIENTS);

  const [view, setView] = useState<View>('start');

  const [isClientEditorOpen, setIsClientEditorOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | undefined>(undefined);

  // --- Roster Management ---
  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setIsClientEditorOpen(true);
  };
  
  const handleAddNewClient = () => {
    setEditingClient(undefined);
    setIsClientEditorOpen(true);
  }

  const handleSaveClient = (clientData: Omit<Client, 'id'> & { id?: string }) => {
    if (clientData.id) { // Editing existing client
      const updatedClient = { ...clientData, id: clientData.id } as Client;
      setRoster(roster.map(c => c.id === updatedClient.id ? updatedClient : c));
    } else { // Adding new client
      const newClient: Client = { ...clientData, id: Date.now().toString() };
      setRoster([...roster, newClient]);
    }
  };

  const handleDeleteClient = (clientId: string) => {
    setRoster(roster.filter(c => c.id !== clientId));
     // Also close editor if the deleted client was being edited
    if (editingClient?.id === clientId) {
        setIsClientEditorOpen(false);
        setEditingClient(undefined);
    }
  };

  const handleCreateClientFromAssessment = (
    clientInfo: { name: string; dateOfBirth: string },
    programId: string,
    assessmentDate: string
  ) => {
      const newClient: Client = {
          id: Date.now().toString(),
          name: clientInfo.name,
          programId: programId,
          profile: {
              dateOfBirth: clientInfo.dateOfBirth,
              intakeDate: assessmentDate,
          }
      };
      setRoster(prevRoster => [...prevRoster, newClient]);
  };
  // --- End Roster Management ---

  const renderView = () => {
    switch (view) {
      case 'generator':
        return <NoteGenerator 
            roster={roster}
            programs={programs}
            partners={partners}
            onBack={() => setView('start')}
            onAddNewClient={handleAddNewClient}
            onEditClient={handleEditClient}
            onDeleteClient={handleDeleteClient}
        />;
      case 'assessment':
        return <AssessmentGenerator
            programs={programs}
            partners={partners}
            onBack={() => setView('start')}
            onCreateClient={handleCreateClientFromAssessment}
        />;
      case 'start':
      default:
        return <StartPage onNavigate={setView} />;
    }
  };
  
  return (
    <>
      {renderView()}
      <ClientEditor 
        isOpen={isClientEditorOpen}
        onClose={() => setIsClientEditorOpen(false)}
        onSave={handleSaveClient}
        clientToEdit={editingClient}
        programs={programs}
        partners={partners}
      />
    </>
  );
};

export default App;
