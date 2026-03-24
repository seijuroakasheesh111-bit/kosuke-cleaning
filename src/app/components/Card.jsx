/**
 * Reusable Card component
 * Small clickable card used on dashboards to link to different pages.
 */
import Link from "next/link";
import Image from "next/image";
import styles from "./Card.module.css";

export default function Card({ image, title, page_route }) {
  return (
    <Link href={page_route} className={styles.card}>
      <div className={styles.cardContent}>
        <div className={styles.iconWrapper}>
          <Image
            src={image}
            alt={title}
            width={80}
            height={80}
            className={styles.icon}
          />
        </div>
        <h3 className={styles.title}>{title}</h3>
      </div>
    </Link>
  );
}
