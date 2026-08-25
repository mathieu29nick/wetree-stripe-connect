'use client';

import {
  useEffect,
  useState,
} from 'react';

import Sidebar from '@/components/layout/Sidebar';
import RequestCard from '@/components/request/RequestCard';

import {
  getRequests,
} from '@/lib/api';

import type {
  PurchaseRequest,
} from '@/types/request';

import styles from './page.module.css';

export default function RequestsPage() {
  const [requests, setRequests] =
    useState<PurchaseRequest[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    async function loadRequests() {
      try {
        setLoading(true);

        const result =
          await getRequests();

        setRequests(
          result.requests,
        );

        setError(
          result.error,
        );
      } finally {
        setLoading(false);
      }
    }

    loadRequests();
  }, []);

  return (
    <>
      <Sidebar />

      <main className={styles.page}>
        <header className={styles.header}>
          <div>
            <span>
              MES DEMANDES
            </span>

            <h1>
              Suivez vos demandes
            </h1>

            <p>
              Retrouvez vos demandes,
              leur statut et les informations
              importantes.
            </p>
          </div>

          {!loading && (
            <strong
              className={
                styles.counter
              }
            >
              {requests.length}
            </strong>
          )}
        </header>

        {loading && (
          <div
            className={
              styles.state
            }
          >
            Chargement des demandes...
          </div>
        )}

        {!loading && error && (
          <div
            className={
              styles.state
            }
          >
            <h2>
              Impossible de charger
              les demandes
            </h2>

            <p>{error}</p>
          </div>
        )}

        {!loading &&
          !error &&
          requests.length === 0 && (
            <div
              className={
                styles.state
              }
            >
              <h2>
                Aucune demande
              </h2>

              <p>
                Vos prochaines demandes
                apparaîtront ici.
              </p>
            </div>
          )}

        {!loading &&
          !error &&
          requests.length > 0 && (
            <section
              className={
                styles.grid
              }
            >
              {requests.map(
                (request) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                  />
                ),
              )}
            </section>
          )}
      </main>
    </>
  );
}