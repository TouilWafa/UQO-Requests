export const mockRequests = [
  {
    id: "DEM-001",
    requester: "Demandeur 1",
    requesterEmail: "demandeur1@exemple.ca",
    titre: "Licence pour un logiciel",
    type: "Logiciel",
    statut: "Soumise",
    dateCreation: "2026-01-10",
    dateMaj: "2026-01-12",
  
    
    historique: [
    {
      date: "2026-01-10 09:15",
      acteur: "Laeticia Hammi",
      type: "Création",
      details: "Demande créée avec le statut Brouillon"
    },
    {
      date: "2026-01-11 10:30",
      acteur: "Laeticia Hammi",
      type: "Changement de statut",
      details: "Brouillon → Soumise"
    },
    {
      date: "2026-01-12 14:05",
      acteur: "Gestionnaire Martin",
      type: "Changement de statut",
      details: "Soumise → En validation"
    }
  ]
  },
  {
    id: "DEM-002",
    requester: "Demandeur 1",
    requesterEmail: "demandeur1@exemple.ca",
    titre: "Louer un matériel du laboratoire",
    type: "Approvisionnement",
    statut: "En validation",
    dateCreation: "2026-01-15",
    dateMaj: "2026-01-18",
    Historique : []
  },
  {
    id: "DEM-003",
    requester: "Demandeur 1",
    requesterEmail: "demandeur1@exemple.ca",
    titre: "Remboursement des frais",
    type: "Remboursement",
    statut: "Brouillon",
    dateCreation: "2026-01-20",
    dateMaj: "2026-01-20",
    Historique : []
  },
   {
    id: "DEM-004",
    requester: "Demandeur 1",
    requesterEmail: "demandeur1@exemple.ca",
    titre: "Demande de ressources pédagogiques",
    type: "Bibliothèque",
    statut: "Approuvée",
    dateCreation: "2026-01-20",
    dateMaj: "2026-01-20",
    Historique : []
  },
    {
    id: "DEM-005",
    requester: "Alex",
    requesterEmail: "alex.demandeur@exemple.ca",
    titre: "Demande de renseigements",
    type: "Immigration",
    statut: "Rejetée",
    dateCreation: "2026-01-10",
    dateMaj: "2026-01-12",
    historique: [
    {
      date: "2026-01-10 09:15",
      acteur: "Laeticia Hammi",
      type: "Création",
      details: "Demande créée avec le statut Brouillon"
    },
    {
      date: "2026-01-11 10:30",
      acteur: "Laeticia Hammi",
      type: "Changement de statut",
      details: "Brouillon → Soumise"
    },
    {
      date: "2026-01-12 14:05",
      acteur: "Gestionnaire Martin",
      type: "Changement de statut",
      details: "Soumise → En validation"
    }
  ]
  },
];