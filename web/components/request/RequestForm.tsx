'use client';

import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  Clock3,
  Info,
  Minus,
  Plus,
} from 'lucide-react';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import type { Product } from '@/types/product';
import styles from './RequestForm.module.css';
import {
  createRequest,
  getProduct,
} from '@/lib/api';

interface RequestFormProps {
  productId: string;
}

export default function RequestForm({
  productId,
}: RequestFormProps) {
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [requestedDate, setRequestedDate] = useState('');
  const [requestedTime, setRequestedTime] = useState('18:00');
  const [message, setMessage] = useState('');
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) {
      setError(
        'Aucun produit sélectionné.',
      );
      setLoadingProduct(false);
      return;
    }

    async function loadProduct() {
      try {
        setLoadingProduct(true);
        setError(null);

        const result = await getProduct(productId);

        if (result.error) {
          setError(result.error);
          setProduct(null);
          return;
        }

        if (!result.product) {
          setError(
            'Produit introuvable.',
          );
          return;
        }

        setProduct(result.product);
      } finally {
        setLoadingProduct(false);
      }
    }

    loadProduct();
  }, [productId]);

  const increaseQuantity = () => {
    setQuantity((current) => {
      const max =
        product?.estimatedQuantity;

      if (
        max &&
        current >= max
      ) {
        return current;
      }

      return current + 1;
    });
  };

  const decreaseQuantity = () => {
    setQuantity((current) =>
      Math.max(1, current - 1),
    );
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (
      !product ||
      !requestedDate ||
      !requestedTime
    ) {
      setError(
        'Veuillez renseigner le jour et l’horaire.',
      );

      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const result =
        await createRequest({
          productId: product.id,
          quantity,
          requestedDate,
          requestedTime,
          message:
            message.trim() ||
            undefined,
        });

      if (
        result.error ||
        !result.data
      ) {
        setError(
          result.error ??
            'Impossible de créer la demande.',
        );

        return;
      }

      sessionStorage.setItem(
        'stripeClientSecret',
        result.data.clientSecret,
      );

      sessionStorage.setItem(
        'currentRequestId',
        result.data.request.id,
      );

      router.push(
        `/payment?requestId=${result.data.request.id}`,
      );
    } catch {
      setError(
        'Une erreur inattendue est survenue.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProduct) {
    return (
      <>
        <Sidebar />
        <main
          className={
            styles.pageContainer
          }
        >
          <div
            className={
              styles.loadingState
            }
          >
            Chargement de la demande...
          </div>
        </main>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Sidebar />

        <main
          className={
            styles.pageContainer
          }
        >
          <div
            className={
              styles.errorState
            }
          >
            <h2>
              Impossible de préparer
              votre demande
            </h2>

            <p>
              {error ??
                'Produit introuvable.'}
            </p>

            <button
              type="button"
              onClick={() =>
                router.push('/')
              }
            >
              Retour aux produits
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Sidebar />

      <main
        className={
          styles.pageContainer
        }
      >
        <div className={styles.card}>
          {/* HEADER */}

          <header
            className={
              styles.header
            }
          >
            <button
              type="button"
              className={
                styles.backButton
              }
              onClick={() =>
                router.back()
              }
              aria-label="Retour"
            >
              <ArrowLeft
                size={21}
              />
            </button>

            <div>
              <h1>
                Ma demande
              </h1>

              <p>
                {product.title}
              </p>
            </div>
          </header>

          <form
            className={styles.form}
            onSubmit={handleSubmit}
          >
            {/* DATE */}

            <div
              className={
                styles.fieldGroup
              }
            >
              <label
                htmlFor="requestedDate"
              >
                Jour
              </label>

              <div
                className={
                  styles.inputWrapper
                }
              >
                <input
                  id="requestedDate"
                  type="date"
                  value={
                    requestedDate
                  }
                  onChange={(event) =>
                    setRequestedDate(
                      event.target.value,
                    )
                  }
                  className={
                    styles.input
                  }
                  required
                />

                <CalendarDays
                  size={20}
                  className={
                    styles.fieldIcon
                  }
                />
              </div>
            </div>

            {/* HORAIRE */}

            <div
              className={
                styles.fieldGroup
              }
            >
              <label
                htmlFor="requestedTime"
              >
                Horaire
              </label>

              <div
                className={
                  styles.timeWrapper
                }
              >
                <Clock3
                  size={21}
                  className={
                    styles.timeIcon
                  }
                />

                <select
                  id="requestedTime"
                  value={
                    requestedTime
                  }
                  onChange={(event) =>
                    setRequestedTime(
                      event.target.value,
                    )
                  }
                  className={
                    styles.select
                  }
                >
                  <option value="08:00">
                    08h00
                  </option>

                  <option value="09:00">
                    09h00
                  </option>

                  <option value="10:00">
                    10h00
                  </option>

                  <option value="11:00">
                    11h00
                  </option>

                  <option value="14:00">
                    14h00
                  </option>

                  <option value="15:00">
                    15h00
                  </option>

                  <option value="16:00">
                    16h00
                  </option>

                  <option value="17:00">
                    17h00
                  </option>

                  <option value="18:00">
                    18h00
                  </option>

                  <option value="19:00">
                    19h00
                  </option>

                  <option value="20:00">
                    20h00
                  </option>

                  <option value="21:00">
                    21h00
                  </option>
                </select>

                <ChevronDown
                  size={20}
                  className={
                    styles.selectArrow
                  }
                />
              </div>
            </div>

            {/* QUANTITY */}

            <div
              className={
                styles.fieldGroup
              }
            >
              <label>
                Quantité souhaitée
              </label>

              <div
                className={
                  styles.quantityRow
                }
              >
                <div
                  className={
                    styles.quantityControl
                  }
                >
                  <button
                    type="button"
                    onClick={
                      decreaseQuantity
                    }
                    disabled={
                      quantity <= 1
                    }
                    aria-label="Diminuer la quantité"
                  >
                    <Minus size={19} />
                  </button>

                  <strong>
                    {quantity}
                  </strong>

                  <button
                    type="button"
                    onClick={
                      increaseQuantity
                    }
                    disabled={
                      !!product.estimatedQuantity &&
                      quantity >=
                        product.estimatedQuantity
                    }
                    aria-label="Augmenter la quantité"
                  >
                    <Plus size={19} />
                  </button>
                </div>

                <span
                  className={
                    styles.productUnit
                  }
                >
                  produits
                </span>
              </div>

              {product.estimatedQuantity && (
                <span
                  className={
                    styles.quantityHint
                  }
                >
                  {
                    product.estimatedQuantity
                  }{' '}
                  disponibles
                </span>
              )}
            </div>

            {/* MESSAGE */}

            <div
              className={
                styles.fieldGroup
              }
            >
              <label htmlFor="message">
                Message{' '}
                <span>
                  (facultatif)
                </span>
              </label>

              <div
                className={
                  styles.textareaWrapper
                }
              >
                <textarea
                  id="message"
                  maxLength={200}
                  value={message}
                  onChange={(event) =>
                    setMessage(
                      event.target.value,
                    )
                  }
                  placeholder="Bonjour, je souhaiterais..."
                  className={
                    styles.textarea
                  }
                />

                <span
                  className={
                    styles.counter
                  }
                >
                  {message.length}/200
                </span>
              </div>
            </div>

            {/* ERROR */}

            {error && (
              <div
                className={
                  styles.formError
                }
              >
                {error}
              </div>
            )}

            {/* INFORMATION */}

            <div
              className={
                styles.infoBox
              }
            >
              <Plus
                size={17}
                className={
                  styles.infoIcon
                }
              />

              <p>
                Votre demande sera
                envoyée à{' '}
                <strong>
                  {
                    product.seller
                      .name
                  }
                </strong>{' '}
                qui devra la
                confirmer.
                <br />
                Vous serez notifié
                dès qu&apos;il
                répond.
              </p>
            </div>

            {/* SUBMIT */}

            <button
              type="submit"
              className={
                styles.submitButton
              }
              disabled={submitting}
            >
              {submitting
                ? 'Envoi en cours...'
                : 'Envoyer ma demande'}
            </button>
          </form>
        </div>
      </main>
    </>
  );
}