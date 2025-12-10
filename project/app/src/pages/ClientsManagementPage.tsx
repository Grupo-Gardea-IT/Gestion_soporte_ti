import { useState, useEffect } from 'react';
import { Client } from '../features/clients/types';
import ClientApiAdapter from '../features/clients/services/api';
import ClientsTable from '../features/clients/components/ClientsTable';
import ClientForm from '../features/clients/components/ClientForm';

export default function ClientsManagementPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const clientApi = ClientApiAdapter();

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    setIsLoading(true);
    try {
      const response = await clientApi.getAll();
      if (response.isOk && response.data) {
        setClients(response.data);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Ocurrió un error inesperado al cargar los clientes.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (clientData: Omit<Client, '_id'>) => {
    setError(null);
    try {
      const response = editingClient
        ? await clientApi.update(editingClient._id, clientData)
        : await clientApi.create(clientData);

      if (response.isOk) {
        fetchClients(); // Re-fetch to show the latest data
        setIsModalOpen(false);
        setEditingClient(null);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Ocurrió un error inesperado al guardar el cliente.');
    }
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const handleDelete = async (client: Client) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar a ${client.name}?`)) {
      setError(null);
      try {
        const response = await clientApi.delete(client._id);
        if (response.isOk) {
          fetchClients(); // Re-fetch
        } else {
          setError(response.message);
        }
      } catch (err) {
        setError('Ocurrió un error inesperado al eliminar el cliente.');
      }
    }
  };

  return (
    <div className='h-screen w-full bg-cover bg-center flex flex-col p-10'>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Gestión de Clientes</h1>
        <button
          onClick={() => {
            setEditingClient(null);
            setIsModalOpen(true);
          }}
          className="bg-blue-700 hover:bg-blue-800 text-white font-bold py-2 px-4 rounded-xl"
        >
          Crear Cliente
        </button>
      </div>

      <div className="rounded-xl bg-base flex flex-col flex-1 w-full p-4 overflow-hidden border border-black">
        {isLoading && <p className="text-center">Cargando...</p>}
        {error && <p className="text-red-500 text-center">{error}</p>}
        {!isLoading && !error && (
          <div className="flex-1 overflow-y-auto">
            <ClientsTable clients={clients} onEdit={handleEdit} onDelete={handleDelete} />
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
          <div className="relative mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <h2 className="text-2xl font-bold mb-4">{editingClient ? 'Editar Cliente' : 'Crear Cliente'}</h2>
            <ClientForm
              client={editingClient}
              onSave={handleSave}
              onCancel={() => {
                setIsModalOpen(false);
                setEditingClient(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}